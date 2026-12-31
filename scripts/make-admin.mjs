// Gives an account admin rights: npm run make-admin -- name@example.com
// Makes the account, with a random password shown once, if there is none.
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { LOCAL_DB_URI } from "./local-db.mjs";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- name@example.com");
  process.exit(1);
}
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
try {
  await mongoose.connect(process.env.MONGODB_URI ?? LOCAL_DB_URI, { serverSelectionTimeoutMS: 4000 });
} catch {
  console.error("Could not reach the database. Keep `npm run dev` running in another terminal and try again.");
  process.exit(1);
}
const { matchedCount } = await mongoose.connection.collection("users").updateOne({ email }, { $set: { role: "admin" } });
if (matchedCount) {
  console.log(`${email} is now an admin. Sign in and open /admin.`);
} else {
  const password = randomBytes(9).toString("base64url");
  const now = new Date();
  await mongoose.connection.collection("users").insertOne({
    name: "Admin", email, phone: "", passwordHash: await bcrypt.hash(password, 12), role: "admin", sessionVersion: 1, createdAt: now, updatedAt: now, __v: 0,
  });
  console.log(`Made an admin account.\nEmail: ${email}\nPassword: ${password}\nThis password is shown only once. Sign in at /sign-in.`);
}
await mongoose.disconnect();
