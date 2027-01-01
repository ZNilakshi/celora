import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { GuestExtras } from "@/components/invitation/guest-extras";
import { templateComponents } from "@/generated/template-components";
import { coupleNames, draftToInvitation, eventLabel, startsAt } from "@/lib/draft";
import type { CoupleEvent } from "@/lib/event-types";
import { formatDate } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import { connectDb } from "@/server/db";
import { Table } from "@/server/models";
import { galleryOpen, mediaForGuest } from "@/server/services/gallery";
import { openGuestLink } from "@/server/services/guests";

// Guests open this from WhatsApp, not through a link on our website, so there is no navigation to speed up.
export const instant = false;

const load = cache(async (token: string) => {
  await connection();
  await connectDb();
  return openGuestLink(token);
});

/** The event in the address, or the first one. */
async function open({ params, searchParams }: PageProps<"/i/[token]">) {
  const [{ token }, { event: wanted }] = await Promise.all([params, searchParams]);
  const opened = await load(token);
  if (!opened) return null;
  const event = opened.events.find((item) => item.id === wanted) ?? opened.events[0];
  return { ...opened, token, event, draft: event.published! };
}

/** The WhatsApp preview. It leaves out the guest's name and the address on purpose. */
export async function generateMetadata(props: PageProps<"/i/[token]">): Promise<Metadata> {
  const opened = await open(props);
  if (!opened) return { title: "Invitation not found", robots: { index: false } };
  const { draft } = opened;
  const title = `${coupleNames(draft)}: ${eventLabel(draft).toLowerCase()} invitation`;
  const description = `Join us on ${formatDate(startsAt(draft), "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}. Tap to open your invitation.`;
  return { title: { absolute: title }, description, openGraph: { title, description, type: "website" }, robots: { index: false }, referrer: "no-referrer" };
}

export default async function GuestInvitationPage(props: PageProps<"/i/[token]">) {
  const opened = await open(props);
  const Template = opened && templateComponents[opened.draft.templateId];
  if (!opened || !Template) notFound();
  const { guest, events, event, draft, token } = opened;
  const invite = guest.invites.find((item) => item.eventId.equals(event._id))!;
  const [table, hasGallery] = await Promise.all([event.seatingPublished && invite.tableId ? Table.findById(invite.tableId) : null, galleryOpen(event)]);
  const files = hasGallery ? await mediaForGuest(event.id, guest.id) : [];
  const started = Date.parse(startsAt(draft)) < new Date().getTime();
  const data = draftToInvitation(draft);

  return (
    <Template
      data={{
        ...data,
        guest: {
          name: guest.name, seats: guest.seats, meals: data.guest.meals,
          reply: invite.answer && { answer: invite.answer, attending: invite.attending, attendees: [...invite.attendees], meals: [...(invite.meals ?? [])], message: invite.message },
          replyTo: { path: `/api/i/${token}/reply`, eventId: event.id },
        },
      }}
      showReply={!started}
      extra={
        <GuestExtras
          labels={LABELS[draft.language]}
          table={table?.name}
          other={events.filter((item) => item !== event).map((item) => ({
            href: `/i/${token}?event=${item.id}`, type: item.published!.eventType as CoupleEvent, // only these share a guest list
            when: formatDate(startsAt(item.published!), draft.language, { day: "numeric", month: "long", year: "numeric" }),
          }))}
          photos={hasGallery ? { token, eventId: event.id, files } : undefined}
        />
      }
    />
  );
}
