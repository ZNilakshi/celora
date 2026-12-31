import "server-only";

export const csvFile = (text: string, name: string) => new Response(text, {
  headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "private, no-store" },
});
