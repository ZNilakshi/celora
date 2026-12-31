import Link from "next/link";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { STAGE_LABELS } from "@/lib/design";
import { formatDate } from "@/lib/invitation";
import { adminDesigns } from "@/server/services/designs";
import { pageAdmin } from "@/server/session";

const day = (date: string) => formatDate(date, "en", { day: "numeric", month: "short", year: "numeric" });

async function Queue() {
  const designs = await adminDesigns(await pageAdmin());
  if (designs.length === 0) return <p className="mt-5">Nothing yet. Customers who choose a customized plan or send an idea appear here.</p>;
  return (
    <ul className="mt-5 grid gap-3">
      {designs.map((design) => (
        <li key={design.id}>
          <Link href={`/admin/designs/${design.id}`} className="grid gap-x-6 gap-y-2 border border-line bg-paper px-5 py-4 hover:border-violet sm:grid-cols-[1fr_auto] sm:items-center">
            <span className="min-w-0"><strong className="block wrap-break-word">{design.name}</strong>{design.project && <span className="block font-medium">Project {design.project} of 2</span>}<span className="wrap-break-word text-ink-soft">{design.customer}, event on {day(design.date)}{design.dueDate && `, design due ${day(design.dueDate)}`}</span>{design.missing && <span className="block">Project 2 starts when the customer adds the {design.missing}.</span>}</span>
            <span className="flex flex-wrap items-center gap-2">{design.plan && <span>{design.plan}, {design.paid ? "paid" : "not paid"}</span>}{design.waitsForAnswer && <StatusBadge tone="bad">New message</StatusBadge>}<StatusBadge tone={design.stage === "approved" ? "good" : design.stage === "review" ? "plain" : "wait"}>{design.stage ? STAGE_LABELS[design.stage] : "No idea sent yet"}</StatusBadge></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdminDesignsPage() {
  return <DataPage><h1 className="text-4xl">Custom designs</h1><Queue /></DataPage>;
}
