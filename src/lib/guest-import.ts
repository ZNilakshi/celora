import { cleanPhone, GUEST_CATEGORIES, isPhone, MAX_SEATS, type GuestCategory, type Side } from "@/lib/guests";

export type ImportedGuest = { name: string; phone: string; seats: number; side: Side; category: GuestCategory; events: ("wedding" | "homecoming")[] };
export type ImportResult = { guests: ImportedGuest[]; problems: { row: number; text: string }[] };

/** Reads CSV text into rows. Understands quotes, and commas, semicolons or tabs between columns. */
export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "");
  const firstLine = source.split(/\r?\n/, 1)[0];
  const separator = [",", ";", "\t"].reduce((best, mark) => (firstLine.split(mark).length > firstLine.split(best).length ? mark : best));
  const rows: string[][] = [[]];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { cell += '"'; i++; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell === "") quoted = true;
    else if (char === separator) { rows.at(-1)!.push(cell); cell = ""; }
    else if (char === "\n") { rows.at(-1)!.push(cell); cell = ""; rows.push([]); }
    else if (char !== "\r") cell += char;
  }
  rows.at(-1)!.push(cell);
  return rows;
}

const HEADERS = {
  name: /^(guest )?(full )?names?$/, phone: /phone|mobile|whatsapp|telephone/, seats: /seat|count|how many|^guests$|^people$/,
  side: /side/, category: /category|group|relation/, events: /event|invited to/,
};
type Column = keyof typeof HEADERS;

/** Turns rows into guests. Rows it cannot use are reported, never guessed. */
export function readGuestRows(rows: string[][]): ImportResult {
  const clean = rows.map((row) => row.map((cell) => cell.trim().replace(/^'(?=[=+\-@])/, "")));
  const start = clean.findIndex((row) => row.some((cell) => HEADERS.name.test(cell.toLowerCase())));
  if (start < 0) return { guests: [], problems: [{ row: 1, text: "The first row needs a column called Name." }] };
  const columns = Object.fromEntries((Object.keys(HEADERS) as Column[]).map((key) => [key, clean[start].findIndex((cell) => HEADERS[key].test(cell.toLowerCase()))])) as Record<Column, number>;
  const result: ImportResult = { guests: [], problems: [] };
  clean.slice(start + 1).forEach((row, index) => {
    if (row.every((cell) => !cell)) return;
    const at = (key: Column) => row[columns[key]] ?? "";
    const problem = (text: string) => result.problems.push({ row: start + index + 2, text });
    const phone = cleanPhone(at("phone"));
    const seats = at("seats") ? Number(at("seats")) : 1;
    if (!at("name")) return problem("The name is missing.");
    if (at("name").length > 80) return problem("The name is longer than 80 characters.");
    if (phone && !isPhone(phone)) return problem(`“${at("phone")}” is not a full phone number.`);
    if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) return problem(`Seats must be a number from 1 to ${MAX_SEATS}.`);
    const side = at("side").toLowerCase();
    const events = at("events").toLowerCase();
    const both = /both|all/.test(events);
    result.guests.push({
      name: at("name"), phone, seats,
      side: /bride/.test(side) && !/groom/.test(side) ? "bride" : /groom/.test(side) && !/bride/.test(side) ? "groom" : "both",
      category: GUEST_CATEGORIES.find((item) => item.toLowerCase() === at("category").toLowerCase()) ?? "Other",
      events: (["wedding", "homecoming"] as const).filter((type) => both || events.includes(type)),
    });
  });
  return result;
}
