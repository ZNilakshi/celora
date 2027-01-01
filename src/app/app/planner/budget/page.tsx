import { AreaHeader, loadPlanner, type AreaSearch } from "@/components/area/area";
import { Budget } from "@/components/planner/budget";
import { DataPage } from "@/components/ui/page";
import type { CoupleEvent } from "@/lib/event-types";
import { formatLkr } from "@/config/plans";
import { budgetSummary } from "@/lib/planner";
import { packageEvents } from "@/server/services/access";
import { listCosts, listVendors } from "@/server/services/planner";

async function BudgetContent({ searchParams }: { searchParams: AreaSearch }) {
  const { space } = await loadPlanner(searchParams);
  const events = await packageEvents(space.event);
  const budgets = await Promise.all(events.map(async (event) => {
    const [costs, vendors] = await Promise.all([listCosts(event), listVendors(event)]);
    return { event, costs, vendors, summary: budgetSummary(costs, vendors) };
  }));
  const { costs, vendors } = budgets.find(({ event }) => event.id === space.event.id)!;
  const add = (pick: (item: (typeof budgets)[number]) => number) => formatLkr(budgets.reduce((sum, item) => sum + pick(item), 0));
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6">
      <AreaHeader title="Budget" area="planner" space={space} help="Only you and the people you invite can see this." />
      <Budget key={space.event.id} eventId={space.event.id} type={space.event.draft.eventType as CoupleEvent} total={space.event.budgetTotal} costs={costs} vendors={vendors} />
      {events.length > 1 && (
        <section className="rounded-3xl bg-(--butter) p-5 md:p-7">
          <h2 className="text-2xl">Wedding and homecoming together</h2>
          <p className="mt-2">Budget {add(({ event }) => event.budgetTotal)}, planned {add(({ summary }) => summary.expected)}, paid {add(({ summary }) => summary.paid)}, still to pay {add(({ summary }) => summary.toPay)}</p>
        </section>
      )}
    </div>
  );
}

export default function BudgetPage({ searchParams }: PageProps<"/app/planner/budget">) {
  return <DataPage><BudgetContent searchParams={searchParams} /></DataPage>;
}
