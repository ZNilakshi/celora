import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { templateComponents } from "@/generated/template-components";
import { draftToInvitation } from "@/lib/draft";
import { orNotFound } from "@/server/page-data";
import { designPreview } from "@/server/services/designs";
import { pageUser } from "@/server/session";

export const metadata: Metadata = { title: "Your design preview", robots: { index: false } };

// Opened inside a phone frame, never through a link, so there is no navigation to speed up.
export const instant = false;

/** A custom design with the customer's real details. `cover` skips the envelope for the small picture on Home. */
export default async function DesignPreviewPage({ params, searchParams }: PageProps<"/design-preview/[id]">) {
  const [{ id }, { design, cover }] = await Promise.all([params, searchParams]);
  const { draft, templateId } = await orNotFound(designPreview(await pageUser(), id, design));
  const Template = templateComponents[templateId];
  if (!Template) notFound();
  return (
    <>
      {cover && <style>{".gate { display: none !important; }"}</style>}
      <Template data={draftToInvitation(draft)} />
      <div className="watermark" aria-hidden="true" />
    </>
  );
}
