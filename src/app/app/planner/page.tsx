import { AreaHeader, loadPlanner, type AreaSearch } from "@/components/area/area";
import { Checklist } from "@/components/planner/checklist";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { isCoupleEvent } from "@/lib/event-types";
import { TIME_ZONE } from "@/lib/invitation";
import { monthsBefore, type TaskView } from "@/lib/planner";
import { listTasks } from "@/server/services/planner";

/** Sri Lanka's date, some days from now, as "YYYY-MM-DD". */
const dateIn = (days: number) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date(new Date().getTime() + days * 86_400_000));

function groupTasks(tasks: TaskView[], eventDate: string, eventName: string) {
  const [today, nextWeek] = [dateIn(0), dateIn(7)];
  const open = tasks.filter((task) => !task.done);
  const later = open.filter((task) => task.due > nextWeek);
  const monthsLeft = (due: string) => [12, 9, 6, 4, 3, 2, 1].find((months) => due <= monthsBefore(eventDate, months)) ?? 0;
  const groups = [
    { title: "Late", late: true, tasks: open.filter((task) => task.due < today) },
    { title: "This week", tasks: open.filter((task) => task.due >= today && task.due <= nextWeek) },
    ...[12, 9, 6, 4, 3, 2, 1, 0].map((months) => ({
      title: months === 0 ? "The last month" : `${months} ${months === 1 ? "month" : "months"} before the ${eventName}`,
      tasks: later.filter((task) => monthsLeft(task.due) === months),
    })),
    { title: "Done", tasks: tasks.filter((task) => task.done) },
  ];
  return groups.filter((group) => group.tasks.length > 0);
}

async function Planner({ searchParams }: { searchParams: AreaSearch }) {
  const { space, available } = await loadPlanner(searchParams, true);
  if (!available) {
    const others = space.choices.filter((choice) => isCoupleEvent(choice.type));
    return (
      <Card className="grid max-w-3xl justify-items-start gap-4">
        <h1 className="text-4xl">Planner</h1>
        <p>The planner is for weddings and homecomings. For this event, use Guests to manage your list, replies and tables.</p>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={`/app/guests?event=${space.event.id}`}>Go to Guests</ButtonLink>
          {others.map((choice) => <ButtonLink key={choice.id} variant="secondary" href={`/app/planner?event=${choice.id}`}>{choice.label}</ButtonLink>)}
        </div>
      </Card>
    );
  }
  const tasks = await listTasks(space.event);
  const { date, eventType } = space.event.draft;
  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6">
      <AreaHeader title="Checklist" area="planner" space={space} help={`Dates are counted back from the ${eventType}. If you change its date, they move too.`} />
      <Checklist key={space.event.id} eventId={space.event.id} groups={groupTasks(tasks, date, eventType)} total={tasks.length} done={tasks.filter((task) => task.done).length} />
    </div>
  );
}

export default function PlannerPage({ searchParams }: PageProps<"/app/planner">) {
  return <DataPage><Planner searchParams={searchParams} /></DataPage>;
}
