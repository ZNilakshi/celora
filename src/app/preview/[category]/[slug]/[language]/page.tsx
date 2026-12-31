import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { templateComponents } from "@/generated/template-components";
import { templates } from "@/generated/templates";
import { allTemplates } from "@/server/all-templates";
import type { Language } from "@/lib/invitation";
import { sampleInvitation } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Sample invitation", robots: { index: false } };

// Opened as a whole document inside the phone frame, never through a link, so there is no navigation to speed up.
export const instant = false;

const languagesFor = (category: string): Language[] => (category === "wedding" ? ["en", "si", "ta"] : ["en"]);

export function generateStaticParams() {
  return templates.flatMap(({ category, slug }) => languagesFor(category).map((language) => ({ category, slug, language })));
}

export default async function PreviewPage({ params }: PageProps<"/preview/[category]/[slug]/[language]">) {
  const { category, slug, language } = await params;
  // Customers' own designs open here only on the designer's computer.
  const list = process.env.NODE_ENV === "development" ? allTemplates : templates;
  const entry = list.find((t) => t.id === `${category}/${slug}`);
  const lang = languagesFor(entry?.category ?? "").find((l) => l === language);
  if (!entry || !lang) notFound();

  const Template = templateComponents[entry.id];
  return (
    <>
      <Template data={sampleInvitation(category === "custom" ? `${entry.category}/custom` : entry.id, lang)} />
      <div className="watermark" aria-hidden="true" />
    </>
  );
}
