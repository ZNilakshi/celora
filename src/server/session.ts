import "server-only";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { connectDb } from "@/server/db";
import { User, type UserDoc } from "@/server/models";

type SessionData = { userId?: string; version?: number };
const DAYS_30 = 60 * 60 * 24 * 30;

async function session() {
  await connection(); // the session checks the time, so it belongs to a real visit, never to a prepared page
  const cookieStore = await cookies();
  const password = process.env.SESSION_SECRET;
  if (!password || password.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters. See env.example.");
  return getIronSession<SessionData>(cookieStore, {
    password,
    cookieName: "wedvibe",
    ttl: DAYS_30,
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" },
  });
}

export async function startSession(user: UserDoc) {
  const current = await session();
  current.userId = user.id;
  current.version = user.sessionVersion;
  await current.save();
}

export async function endSession() {
  (await session()).destroy();
}

/** The signed-in user, checked against the database on every request. */
export const currentUser = cache(async (): Promise<UserDoc | null> => {
  const { userId, version } = await session();
  if (!userId) return null;
  await connectDb();
  const user = await User.findById(userId);
  return user && user.sessionVersion === version ? user : null;
});

export async function pageUser() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  return user;
}

/** Customers get "not found", so the admin area does not show that it exists. */
export async function pageAdmin() {
  const user = await pageUser();
  if (user.role !== "admin") notFound();
  return user;
}
