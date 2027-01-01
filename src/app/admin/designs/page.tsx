import { PlaceTop } from "@/components/account/places";
import { Nothing, Row } from "@/components/admin/parts";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { STAGE_LABELS } from "@/lib/design";
import { formatDate } from "@/lib/invitation";
import { adminDesigns } from "@/server/services/designs";
import { pageAdmin } from "@/server/session";

const day = (date: string) => formatDate(date, "en", { day: "numeric", month: "short", year: "numeric" });

async function Queue() {
  const designs = await adminDesigns(await pageAdmin());
  if (designs.length === 0) return <Nothing>Nothing yet. Customers who choose a customized plan or send an idea appear here.</Nothing>;
  return (
    <ul className="grid gap-3">
      {designs.map((design) => (
        <Row key={design.id} href={`/admin/designs/${design.id}`} name={design.name} side={<>{design.waitsForAnswer && <StatusBadge tone="bad">New message</StatusBadge>}<StatusBadge tone={design.stage === "approved" ? "good" : design.stage === "review" ? "plain" : "wait"}>{design.stage ? STAGE_LABELS[design.stage] : "No idea sent yet"}</StatusBadge></>}>
          {design.project && <span className="block font-medium text-ink">Project {design.project} of 2</span>}
          {design.dueDate ? `Ready by ${day(design.dueDate)}, event` : "Event"} on {day(design.date)}{design.plan && (design.paid ? ", paid" : ", not paid yet")}
          {design.missing && <span className="block">Project 2 starts when the customer adds the {design.missing}.</span>}
        </Row>
      ))}
    </ul>
  );
}

export default function AdminDesignsPage() {
  return <DataPage><PlaceTop title="Designs" /><Queue /></DataPage>;
}
