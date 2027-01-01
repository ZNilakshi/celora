import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PlanCard } from "@/components/account/plan-card";
import { eventLabel, otherType } from "@/lib/draft";
import { Editor } from "@/components/studio/editor";
import { orNotFound } from "@/server/page-data";
import { hasDesign } from "@/server/services/designs";
import { designedByTeam, eventView, ownDesign, ownEvent, ownPackage, packageView } from "@/server/services/events";
import { pageUser } from "@/server/session";

async function LoadEditor({ params }: Pick<PageProps<"/app/studio/[id]">, "params">) {
  const { id } = await params;
  const user = await pageUser();
  const doc = await orNotFound(ownEvent(user, id));
  // Our team makes the design, so there is nothing to design here. They follow it instead.
  if (await designedByTeam(doc)) redirect((await hasDesign(doc)) ? `/app/design/${id}` : `/app?event=${id}`);
  const event = eventView(doc);
  const own = await ownDesign(doc);
  const choosing = !event.mainId && (event.status === "draft" || event.status === "rejected");
  const second = otherType(event.draft.eventType);
  const empty = choosing && second && packageView(doc, (await ownPackage(user, id)).second).hasEmptySpace;
  const note = event.status === "published" ? "Guests see changes after you update the live invitation." : "Only you can see this until you publish.";
  return <Editor key={event.id} eventId={event.id} initial={event.draft} note={note} ownDesign={own && { id: own.id, name: "Your own design", thumbnail: own.thumbnail }} planCard={choosing && <div className="grid grid-cols-1 gap-3"><PlanCard type={eventLabel(event.draft).toLowerCase()} eventId={event.id} plan={event.plan} options={event.planOptions} paidPlanId={event.planId} contact={{ name: user.name, phone: user.phone }} />{empty && <p>This plan has a space for your {second} too. <Link href="/app" className="font-semibold underline underline-offset-4">Create it on Home</Link></p>}</div>} />;
}

export default function EditInvitationPage({ params }: PageProps<"/app/studio/[id]">) {
  return <Suspense fallback={<p className="page-width py-10">Loading your invitation…</p>}><LoadEditor params={params} /></Suspense>;
}
