import { AreaHeader, loadArea, type AreaSearch } from "@/components/area/area";
import { Replies } from "@/components/guests/replies";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { occasion } from "@/lib/draft";
import { listGuests } from "@/server/services/guests";

async function RepliesContent({ searchParams }: { searchParams: AreaSearch }) {
  const { user, space } = await loadArea(searchParams);
  const guests = await listGuests(user, space.event.id, true);
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Replies" area="guests" space={space} help="Guests reply from their private link. If someone tells you by phone, record it here." />
      {guests.length === 0
        ? <Card className="grid justify-items-start gap-4"><p>Replies appear here once you have guests.</p><ButtonLink href={`/app/guests/add?event=${space.event.id}`}>Add guests</ButtonLink></Card>
        : <Replies key={space.event.id} eventId={space.event.id} guests={guests} eventName={occasion(space.event.draft)} address={space.main.slug} />}
    </div>
  );
}

export default function RepliesPage({ searchParams }: PageProps<"/app/guests/replies">) {
  return <DataPage><RepliesContent searchParams={searchParams} /></DataPage>;
}
