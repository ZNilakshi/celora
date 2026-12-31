import { AreaHeader, loadPlanner, type AreaSearch } from "@/components/area/area";
import { Vendors } from "@/components/planner/vendors";
import { DataPage } from "@/components/ui/page";
import { listVendors } from "@/server/services/planner";

async function VendorsContent({ searchParams }: { searchParams: AreaSearch }) {
  const { space } = await loadPlanner(searchParams);
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Vendors" area="planner" space={space} help="Your own contacts, in one place. Their costs are counted in your budget." />
      <Vendors key={space.event.id} eventId={space.event.id} vendors={await listVendors(space.event)} />
    </div>
  );
}

export default function VendorsPage({ searchParams }: PageProps<"/app/planner/vendors">) {
  return <DataPage><VendorsContent searchParams={searchParams} /></DataPage>;
}
