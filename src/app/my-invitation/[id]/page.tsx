import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { templates } from "@/generated/templates";
import { templateComponents } from "@/generated/template-components";
import { draftToInvitation } from "@/lib/draft";
import { orNotFound } from "@/server/page-data";
import { eventView, ownDesign, ownEvent } from "@/server/services/events";
import { pageUser } from "@/server/session";

export const metadata: Metadata = { title: "Your invitation", robots: { index: false } };

// Opened inside the phone on Home, never through a link, so there is no navigation to speed up.
export const instant = false;

/** The customer's own invitation as it is now, without its envelope. `design` shows it in another design, for the choice in Studio. Only they can open it. */
export default async function MyInvitationPage({ params, searchParams }: PageProps<"/my-invitation/[id]">) {
  const [{ id }, { design }] = await Promise.all([params, searchParams]);
  const event = await orNotFound(ownEvent(await pageUser(), id));
  const { draft } = eventView(event);
  // Another ready-made design, or the one made for them. Designs made for other customers stay private.
  const isTheirs = typeof design === "string" && (templates.some((t) => t.id === design) || (await ownDesign(event))?.id === design);
  const templateId = isTheirs ? design : draft.templateId;
  const Template = templateComponents[templateId];
  if (!Template) notFound();
  return (
    <>
      <style>{".gate, [data-music] { display: none !important; }"}</style>
      <Template data={draftToInvitation({ ...draft, templateId })} />
    </>
  );
}
