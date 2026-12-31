import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { connection } from "next/server";
import { templateComponents } from "@/generated/template-components";
import { coupleNames, draftToInvitation, eventLabel, startsAt } from "@/lib/draft";
import { formatDate } from "@/lib/invitation";
import { connectDb } from "@/server/db";
import { publishedInvitation } from "@/server/services/events";

// Guests open this from WhatsApp, not through a link on our website, so there is no navigation to speed up.
export const instant = false;

const load = cache(async (slug: string) => {
  await connection();
  await connectDb();
  return publishedInvitation(slug);
});

/** The WhatsApp preview. It leaves out the address on purpose. */
export async function generateMetadata({ params }: PageProps<"/invite/[slug]">): Promise<Metadata> {
  const draft = await load((await params).slug);
  if (!draft) return { title: "Invitation not found", robots: { index: false } };
  const title = `${coupleNames(draft)}: ${eventLabel(draft).toLowerCase()} invitation`;
  const description = `Join us on ${formatDate(startsAt(draft), "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}. Tap to open your invitation.`;
  return { title: { absolute: title }, description, openGraph: { title, description, type: "website" }, robots: { index: false } };
}

export default async function InvitationPage({ params }: PageProps<"/invite/[slug]">) {
  const draft = await load((await params).slug);
  const Template = draft && templateComponents[draft.templateId];
  if (!draft || !Template) notFound();
  return <Template data={draftToInvitation(draft)} showReply={false} />;
}
