import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { connectDb } from "@/server/db";
import { AppError, notFoundError } from "@/server/errors";
import type { UserDoc } from "@/server/models";
import { currentUser } from "@/server/session";

type Handler<P> = (request: NextRequest, context: { params: P; user: UserDoc | null }) => Promise<unknown>;
type UserHandler<P> = (request: NextRequest, context: { params: P; user: UserDoc }) => Promise<unknown>;

/** Only our own pages may change things. */
function checkOrigin(request: NextRequest) {
  if (request.method === "GET") return;
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) throw new AppError(403, "This request was blocked.");
}

function respondTo(error: unknown) {
  if (error instanceof AppError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof z.ZodError) {
    const fields = Object.fromEntries(error.issues.map((issue) => [issue.path.join("."), issue.message]));
    return NextResponse.json({ error: error.issues[0]?.message ?? "Check your details.", fields }, { status: 400 });
  }
  console.error(error);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export function publicRoute<P = object>(handler: Handler<P>) {
  return async (request: NextRequest, context: { params: Promise<P> }) => {
    try {
      checkOrigin(request);
      await connectDb();
      const result = await handler(request, { params: await context.params, user: null });
      return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
    } catch (error) {
      return respondTo(error);
    }
  };
}

export function userRoute<P = object>(handler: UserHandler<P>) {
  return publicRoute<P>(async (request, { params }) => {
    const user = await currentUser();
    if (!user) throw new AppError(401, "Please sign in again.");
    return handler(request, { params, user });
  });
}

export function adminRoute<P = object>(handler: UserHandler<P>) {
  return userRoute<P>(async (request, context) => {
    if (context.user.role !== "admin") throw notFoundError();
    return handler(request, context);
  });
}

export async function readJson<T extends z.ZodType>(request: NextRequest, schema: T, maxBytes = 100_000): Promise<z.output<T>> {
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) throw new AppError(413, "That is too much text.");
  return schema.parse(await request.json().catch(() => null));
}

/** The hosting proxy must set x-forwarded-for. Without it, everyone shares one limit. */
export const clientIp = (request: NextRequest) => request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
