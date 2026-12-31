import { AreaHeader, loadPlanner, type AreaSearch } from "@/components/area/area";
import { Drinks } from "@/components/planner/drinks";
import { DataPage } from "@/components/ui/page";
import { replySummary } from "@/lib/guests";
import { listGuests } from "@/server/services/guests";
import { drinksPlan } from "@/server/services/planner";

async function DrinksContent({ searchParams }: { searchParams: AreaSearch }) {
  const { user, space } = await loadPlanner(searchParams);
  const [plan, guests] = await Promise.all([drinksPlan(user, space.event), listGuests(user, space.event.id, true)]);
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Liquor planner" area="planner" space={space} help="An estimate to help you buy. Ask your shop if unopened bottles can be returned." />
      <Drinks key={space.event.id} eventId={space.event.id} plan={plan} coming={replySummary(guests, space.event.id).coming} />
    </div>
  );
}

export default function DrinksPage({ searchParams }: PageProps<"/app/planner/drinks">) {
  return <DataPage><DrinksContent searchParams={searchParams} /></DataPage>;
}
