import type { InvitationData } from "@/lib/invitation";

const HOUR = 3_600_000;
const stamp = (time: number) => new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, "");

/** One hour after the last part of the programme, and at least three hours long. */
export function calendarEvent(data: Pick<InvitationData, "names" | "startsAt" | "programme" | "venue">, title: string) {
  const start = Date.parse(data.startsAt);
  const last = data.programme.at(-1)?.time;
  const lastAt = last ? Date.parse(`${data.startsAt.slice(0, 11)}${last}:00+05:30`) : start;
  return { title, start: stamp(start), end: stamp(Math.max(start + 3 * HOUR, lastAt + HOUR)), place: [data.venue.name, data.venue.address].filter(Boolean).join(", ") };
}
type CalendarEvent = ReturnType<typeof calendarEvent>;

export const googleCalendarUrl = ({ title, start, end, place }: CalendarEvent) =>
  `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: title, dates: `${start}/${end}`, location: place })}`;
/** A file for the calendar on iPhones, Outlook and others. */
export const calendarFileUrl = (event: CalendarEvent) => `/api/calendar?${new URLSearchParams(event)}`;

const escape = (text: string) => text.replace(/[\\;,]/g, "\\$&").replace(/\s+/g, " ");
/** Long lines must be folded: the next part starts with a space. */
const fold = (line: string) => [...line].reduce((lines, letter) => {
  if (new TextEncoder().encode(lines.at(-1)! + letter).length > 73) lines.push(" ");
  lines[lines.length - 1] += letter;
  return lines;
}, [""]).join("\r\n");

export const calendarFile = ({ title, start, end, place }: CalendarEvent) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Celora//Invitation//EN", "BEGIN:VEVENT", `UID:${start}-${encodeURIComponent(title).replace(/%/g, "").slice(0, 60)}@celora`, `DTSTAMP:${start}`, `DTSTART:${start}`, `DTEND:${end}`, `SUMMARY:${escape(title)}`, `LOCATION:${escape(place)}`, "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
