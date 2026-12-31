import { strFromU8, unzipSync } from "fflate";

/** Reads the first sheet of an .xlsx file in the browser. An .xlsx file is a zip of XML files. */
export function readExcel(data: Uint8Array): string[][] {
  const files = unzipSync(data, { filter: (file) => /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|worksheets\/[^/]+\.xml)$/.test(file.name) && file.originalSize < 30_000_000 });
  const xml = (name: string) => (files[name] ? new DOMParser().parseFromString(strFromU8(files[name]), "application/xml") : null);
  const all = (node: Document | Element | null, tag: string) => (node ? [...node.getElementsByTagNameNS("*", tag)] : []);
  // Phonetic hints (rPh) are not part of the text.
  const textOf = (node: Element) => all(node, "t").filter((t) => t.parentElement?.localName !== "rPh").map((t) => t.textContent).join("");

  const firstSheet = all(xml("xl/workbook.xml"), "sheet")[0];
  const relationId = firstSheet?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
  const target = all(xml("xl/_rels/workbook.xml.rels"), "Relationship").find((item) => item.getAttribute("Id") === relationId)?.getAttribute("Target");
  const sheet = xml(target ? (target.startsWith("/") ? target.slice(1) : `xl/${target}`) : "xl/worksheets/sheet1.xml");
  if (!sheet) throw new Error("We could not read this file. Save it as .xlsx or .csv and try again.");

  const shared = all(xml("xl/sharedStrings.xml"), "si").map(textOf);
  return all(sheet, "row").map((row) => {
    const cells: string[] = [];
    for (const cell of all(row, "c")) {
      const letters = cell.getAttribute("r")?.match(/^[A-Z]+/)?.[0];
      const column = letters ? [...letters].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0) - 1 : cells.length;
      if (column > 50) continue;
      const value = all(cell, "v")[0]?.textContent ?? "";
      const type = cell.getAttribute("t");
      cells[column] = type === "s" ? (shared[Number(value)] ?? "") : type === "inlineStr" ? textOf(cell) : value;
    }
    return Array.from(cells, (cell) => cell ?? "");
  });
}
