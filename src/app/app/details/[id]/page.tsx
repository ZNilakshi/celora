import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Editor } from "@/components/studio/editor";
import { orNotFound } from "@/server/page-data";
import { designedByTeam, eventView, ownEvent } from "@/server/services/events";
import { pageUser } from "@/server/session";

async function LoadDetails({ params }: Pick<PageProps<"/app/details/[id]">, "params">) {
  const { id } = await params;
  const doc = await orNotFound(ownEvent(await pageUser(), id));
  if (!(await designedByTeam(doc))) redirect(`/app/studio/${id}`);
  const event = eventView(doc);
  return <Editor key={event.id} details eventId={event.id} initial={event.draft} note={event.status === "published" ? "Guests see changes after you update the live invitation." : "Your new design uses these details."} />;
}

/** For customers whose design our team makes: only what the invitation says. They follow the design itself on Home. */
export default function DetailsPage({ params }: PageProps<"/app/details/[id]">) {
  return <Suspense fallback={<p className="page-width py-10">Loading your details…</p>}><LoadDetails params={params} /></Suspense>;
}
