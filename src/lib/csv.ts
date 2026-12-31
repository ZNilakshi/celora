/** Stops a spreadsheet from running a name such as "=HYPERLINK(...)" as a formula. */
function cell(value: string | number) {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

/** The mark at the start lets Excel show Sinhala and Tamil correctly. */
export const toCsv = (rows: (string | number)[][]) => `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}\r\n`;
