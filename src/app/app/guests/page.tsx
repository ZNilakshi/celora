import { AreaHeader, loadArea, type AreaSearch } from "@/components/area/area";
import { GuestList } from "@/components/guests/guest-list";
import { LinksLocked } from "@/components/guests/links-locked";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { guestMessage, listGuests } from "@/server/services/guests";

async function Guests({ searchParams }: { searchParams: AreaSearch }) {
  const { user, space } = await loadArea(searchParams);
  const [guests, parts] = await Promise.all([listGuests(user, space.event.id, true), guestMessage(space.event)]);
  const add = <ButtonLink href={`/app/guests/add?event=${space.event.id}`}>Add guests</ButtonLink>;
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Guest list" area="guests" space={space} help="Each guest gets one private link for their invitation, reply and table. They never sign in." action={guests.length > 0 && add} />
      <LinksLocked space={space} />
      {guests.length === 0
        ? <Card className="grid justify-items-start gap-4"><h2 className="text-2xl">No guests yet</h2><p>Type a few names, or import your list from Excel.</p>{add}</Card>
        : <GuestList key={space.event.id} eventId={space.event.id} guests={guests} events={space.events} parts={parts} />}
    </div>
  );
}

export default function GuestsPage({ searchParams }: PageProps<"/app/guests">) {
  return <DataPage><Guests searchParams={searchParams} /></DataPage>;
}
