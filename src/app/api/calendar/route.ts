import { z } from "zod";
import { calendarFile } from "@/lib/calendar";

const time = z.string().regex(/^\d{8}T\d{6}Z$/);
const schema = z.object({ title: z.string().min(1).max(200), start: time, end: time, place: z.string().max(260) });

/** The day as a calendar file. Everything is in the address, so nothing private is looked up. */
export function GET(request: Request) {
  const found = schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!found.success) return new Response("Not found", { status: 404 });
  return new Response(calendarFile(found.data), { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="invitation.ics"', "X-Content-Type-Options": "nosniff" } });
}
