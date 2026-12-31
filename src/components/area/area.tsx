import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AreaTabs, EventSwitcher } from "@/components/area/area-nav";
import { offersGallery } from "@/config/plans";
import { EVENT_KINDS, isCoupleEvent } from "@/lib/event-types";
import { orNotFound } from "@/server/page-data";
import { workspace, type Workspace } from "@/server/services/access";
import { pageUser } from "@/server/session";

export type AreaSearch = Promise<{ [key: string]: string | string[] | undefined }>;

/** The signed-in user and the event in the address, for every Guests and Planner page. */
export async function loadArea(searchParams: AreaSearch) {
  const [user, { event }] = await Promise.all([pageUser(), searchParams]);
  const space = await orNotFound(workspace(user, event));
  if (!space) redirect("/app");
  return { user, space };
}

/** For the Planner, which only weddings and homecomings have. The planner's first page explains this, so other pages go there. */
export async function loadPlanner(searchParams: AreaSearch, isFirstPage = false) {
  const { user, space } = await loadArea(searchParams);
  if (isCoupleEvent(space.event.draft.eventType)) return { user, space, available: true };
  const { event: asked } = await searchParams;
  const other = !asked && space.choices.find((choice) => isCoupleEvent(choice.type));
  if (other) return { user, space: await orNotFound(workspace(user, other.id)) as Workspace, available: true };
  if (!isFirstPage) redirect(`/app/planner?event=${space.event.id}`);
  return { user, space, available: false };
}

const TABS = {
  guests: [["Guest list", "/app/guests"], ["Replies", "/app/guests/replies"], ["Tables", "/app/guests/tables"], ["Gallery", "/app/guests/gallery"]],
  planner: [["Checklist", "/app/planner"], ["Budget", "/app/planner/budget"], ["Vendors", "/app/planner/vendors"], ["Drinks", "/app/planner/drinks"]],
} as const;

export function AreaHeader({ title, area, space, help, action }: { title: string; area: keyof typeof TABS; space: Workspace; help: string; action?: ReactNode }) {
  const group = EVENT_KINDS[space.event.draft.eventType].group;
  const choices = area === "planner" ? space.choices.filter((choice) => isCoupleEvent(choice.type)) : space.choices;
  const tabs = TABS[area].filter(([label]) => label !== "Gallery" || offersGallery(group));
  return (
    <div className="grid grid-cols-1 gap-4 print:hidden">
      <EventSwitcher choices={choices} current={space.event.id} />
      <AreaTabs tabs={tabs} eventId={space.event.id} label={area === "guests" ? "Guests" : "Planner"} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">{title}</h1>
        {action}
      </div>
      <p className="max-w-2xl text-ink-soft">{help}</p>
    </div>
  );
}
