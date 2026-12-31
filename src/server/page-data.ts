import "server-only";
import { notFound } from "next/navigation";
import { AppError } from "@/server/errors";

/** Turns a service's "not found" into the not-found page. */
export async function orNotFound<T>(data: Promise<T>): Promise<T> {
  try {
    return await data;
  } catch (error) {
    if (error instanceof AppError && error.status === 404) notFound();
    throw error;
  }
}
