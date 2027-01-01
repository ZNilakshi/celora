import "server-only";
import type { NextRequest } from "next/server";
import { AppError } from "@/server/errors";
import { openMedia, readRange, type StoredFile } from "@/server/services/gallery";

/** Phones ask for a video or a song in parts. */
export function mediaResponse(request: NextRequest, media: StoredFile) {
  const range = readRange(request.headers.get("range"), media.size);
  if (range === null) throw new AppError(416, "That part of the file does not exist.");
  const headers: Record<string, string> = {
    "Content-Type": media.contentType, "Content-Length": String(range ? range.end - range.start + 1 : media.size),
    "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600", "Content-Disposition": request.nextUrl.searchParams.has("download") ? "attachment" : "inline",
  };
  if (range) headers["Content-Range"] = `bytes ${range.start}-${range.end}/${media.size}`;
  return new Response(openMedia(media, range), { status: range ? 206 : 200, headers });
}
