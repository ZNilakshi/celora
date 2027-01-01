import Link from "next/link";
import { redirect } from "next/navigation";
import { PlaceTop } from "@/components/account/places";
import { packageTypes } from "@/components/account/package-parts";
import { coupleNames, eventLabel } from "@/lib/draft";
import { formatDate } from "@/lib/invitation";
import { EVENT_STATUS_LABELS } from "@/lib/status";
import { listPackages } from "@/server/services/events";
import { pageUser } from "@/server/session";

/** Editing is per invitation. Paying is per package. With only one, it opens at once. */
export async function EventChooser({ title, base }: { title: string; base: "/app/studio" | "/app/pay" }) {
  const packages = await listPackages(await pageUser());
  const items = base === "/app/pay"
    ? packages.map((pack) => ({ event: pack.main, types: packageTypes(pack) }))
    : packages.flatMap((pack) => pack.events.map((event) => ({ event, types: eventLabel(event.draft).toLowerCase() })));
  if (items.length === 0) redirect("/app");
  if (items.length === 1) redirect(`${base}/${items[0].event.id}`);
  return (
    <>
      <PlaceTop title={title}><p>Tap one to open it.</p></PlaceTop>
      <ul className="mt-6 grid max-w-2xl gap-3">
        {items.map(({ event, types }) => (
          <li key={event.id}>
            <Link href={`${base}/${event.id}`} className="flex min-h-16 flex-wrap items-center justify-between gap-x-4 border border-line bg-paper px-5 py-3 hover:border-violet">
              <span><span className="block font-display text-xl">{coupleNames(event.draft)}, {types}</span>{formatDate(event.draft.date, "en", { day: "numeric", month: "long", year: "numeric" })}</span>
              <span className="text-ink-soft">{EVENT_STATUS_LABELS[event.status]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
