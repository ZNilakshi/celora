import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { AppError, notFoundError } from "@/server/errors";
import { Member, User, type UserDoc } from "@/server/models";
import { idSchema } from "@/server/schemas";

const MAX_MEMBERS = 10;
const DAYS_14 = 14 * 86_400_000;
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function listMembers(user: UserDoc) {
  const members = await Member.find({ ownerId: user._id }).sort({ createdAt: 1 });
  const accounts = await User.find({ _id: { $in: members.flatMap((m) => m.userId ?? []) } });
  return members.map((member) => ({
    id: member.id as string, name: member.name, joined: Boolean(member.userId),
    email: accounts.find((account) => member.userId?.equals(account._id))?.email,
    expired: !member.userId && (member.expiresAt?.getTime() ?? 0) < Date.now(),
  }));
}

/** The owner sends this token as a link. Only its hash is kept, so it is shown once. */
export async function inviteMember(user: UserDoc, name: string) {
  if ((await Member.countDocuments({ ownerId: user._id })) >= MAX_MEMBERS) throw new AppError(400, `You can invite up to ${MAX_MEMBERS} people.`);
  const token = randomBytes(32).toString("base64url");
  await Member.create({ ownerId: user._id, name, hash: hashToken(token), expiresAt: new Date(Date.now() + DAYS_14) });
  return { token };
}

export async function joinAsMember(user: UserDoc, token: string) {
  const member = await Member.findOne({ hash: hashToken(token), expiresAt: { $gt: new Date() } });
  if (!member) throw new AppError(400, "This link has expired or was already used. Ask for a new one.");
  if (member.ownerId.equals(user._id)) throw new AppError(400, "This is your own invitation. Send the link to the person you want to invite.");
  try {
    // Matching the hash again makes the link work once only.
    const joined = await Member.findOneAndUpdate({ _id: member._id, hash: member.hash }, { $set: { userId: user._id, joinedAt: new Date() }, $unset: { hash: 1, expiresAt: 1 } });
    if (!joined) throw new AppError(400, "This link was already used. Ask for a new one.");
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AppError(409, "You already help with this event.");
    throw error;
  }
}

/** The owner removes a person, or a member leaves. It works from their next click. */
export async function removeMember(user: UserDoc, id: string) {
  const removed = idSchema.safeParse(id).success && (await Member.findOneAndDelete({ _id: id, $or: [{ ownerId: user._id }, { userId: user._id }] }));
  if (!removed) throw notFoundError();
}

/** People this user helps. */
export async function helpingWith(user: UserDoc) {
  const memberships = await Member.find({ userId: user._id });
  const owners = await User.find({ _id: { $in: memberships.map((m) => m.ownerId) } });
  return memberships.map((m) => ({ id: m.id as string, owner: owners.find((o) => o._id.equals(m.ownerId))?.name ?? "" }));
}
