import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { z } from "zod";
import { AppError } from "@/server/errors";
import { ResetToken, User, type UserDoc } from "@/server/models";
import type { resetSchema, signInSchema, signUpSchema } from "@/server/schemas";

const COST = 12;
// Compared when the email is unknown, so timing does not reveal who has an account.
const DUMMY_HASH = bcrypt.hashSync(randomBytes(16).toString("hex"), COST);
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function signUp(input: z.output<typeof signUpSchema>): Promise<UserDoc> {
  const { password, ...details } = input;
  try {
    return await User.create({ ...details, passwordHash: await bcrypt.hash(password, COST) });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AppError(409, "This email already has an account. Please sign in.");
    throw error;
  }
}

export async function signIn({ email, password }: z.output<typeof signInSchema>): Promise<UserDoc> {
  const user = await User.findOne({ email });
  const correct = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !correct) throw new AppError(401, "The email or password is not right.");
  return user;
}

/** Returns a one-hour token, or null when nobody has that email. */
export async function startReset(email: string) {
  const user = await User.findOne({ email });
  if (!user) return null;
  const token = randomBytes(32).toString("base64url");
  await ResetToken.deleteMany({ userId: user._id });
  await ResetToken.create({ userId: user._id, hash: hashToken(token), expiresAt: new Date(Date.now() + 3_600_000) });
  return { user, token };
}

export async function finishReset({ token, password }: z.output<typeof resetSchema>) {
  const passwordHash = await bcrypt.hash(password, COST);
  // Taking the token out first makes it work once only.
  const found = await ResetToken.findOneAndDelete({ hash: hashToken(token), expiresAt: { $gt: new Date() } });
  if (!found) throw new AppError(400, "This link has expired or was already used. Ask for a new one.");
  await User.updateOne({ _id: found.userId }, { $set: { passwordHash }, $inc: { sessionVersion: 1 } });
}
