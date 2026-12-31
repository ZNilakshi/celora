import Link from "next/link";
import { DesignSettingsForm, DesignUpdateForm } from "@/components/admin/design-forms";
import { DesignUpdates } from "@/components/design/design-updates";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { templates } from "@/generated/templates";
import { STAGE_LABELS } from "@/lib/design";
import { coupleNames, eventLabel } from "@/lib/draft";
import { formatDate } from "@/lib/invitation";
import { whatsappLink } from "@/lib/whatsapp";
import { orNotFound } from "@/server/page-data";
import { adminDesign } from "@/server/services/designs";
import { pageAdmin } from "@/server/session";

async function DesignWork({ params }: Pick<PageProps<"/admin/designs/[id]">, "params">) {
  const work = await orNotFound(adminDesign(await pageAdmin(), (await params).id));
  const { customer, draft, design } = work;
  const folder = `custom/${work.code}`;
  const ready = work.choices.some((choice) => choice.id === folder);
  const start = templates.find((t) => t.category === work.group)?.id;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="grid grid-cols-1 content-start gap-6">
        <div>
          <StatusBadge tone={design?.stage === "approved" ? "good" : "wait"}>{design ? STAGE_LABELS[design.stage] : "No idea sent yet"}</StatusBadge>
          <h1 className="mt-3 text-4xl wrap-break-word">{coupleNames(draft)}</h1>
          <p>{eventLabel(draft)}, {formatDate(draft.date, "en", { day: "numeric", month: "long", year: "numeric" })}. {work.paidPlan ? `Paid for ${work.paidPlan}.` : "Not paid yet."}</p>
        </div>
        {work.projects.length > 0 && (
          <Card className="grid grid-cols-1 gap-3">
            <h2 className="text-2xl">This plan has 2 projects</h2>
            <p>The wedding and the homecoming each get a different design. Make a folder and send updates for each one.</p>
            <div className="flex flex-wrap gap-2">
              {work.projects.map(({ id, label, current }) => id
                ? <Link key={label} href={`/admin/designs/${id}`} aria-current={current ? "page" : undefined} className={buttonClass(current ? "primary" : "secondary")}>{label} design</Link>
                : <p key={label}>The customer has not added the {label} yet. Its project starts when they do.</p>)}
            </div>
          </Card>
        )}
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">Customer</h2>
          <p className="wrap-anywhere">{[customer.name, customer.phone && `+${customer.phone}`, customer.email].filter(Boolean).join(", ")}</p>
          {customer.phone && <div className="flex flex-wrap gap-2"><a href={`tel:+${customer.phone}`} className={buttonClass("secondary")}>Call</a><a href={whatsappLink(`Hello ${customer.name}, this is WedVibe about your design.`, customer.phone)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>Message on WhatsApp</a></div>}
          {work.ideas.map((idea) => <p key={idea.id} className="bg-mist p-4 wrap-anywhere whitespace-pre-line"><strong className="block">Idea, {formatDate(idea.at, "en", { day: "numeric", month: "long" })}{idea.phone && `, call +${idea.phone}`}</strong>{idea.text}</p>)}
        </Card>
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">1. Make the design</h2>
          {ready ? <p>The folder <strong className="wrap-anywhere">templates/{folder}</strong> is ready. Change its files, then publish the website again so the customer sees the latest version.</p> : <>
            <p>On the computer with the website&apos;s code, run this. It copies a design to start from. Any design of the same kind works.</p>
            <code className="block bg-white p-4 wrap-anywhere select-all">npm run new-design -- {work.code} {start}</code>
            <p>Then publish the website again, and the design appears in the list below. You can send progress pictures before that.</p>
          </>}
        </Card>
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">2. Show it to the customer</h2>
          <DesignSettingsForm key={work.choices.length} eventId={work.id} choices={work.choices} templateId={work.templateId} suggested={ready ? folder : undefined} dueDate={design?.dueDate} />
        </Card>
      </div>
      <div className="grid grid-cols-1 content-start gap-6">
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">3. Send an update</h2>
          <DesignUpdateForm eventId={work.id} stage={design?.stage} />
        </Card>
        {design && design.updates.length > 0 && <section><h2 className="mb-3 text-2xl">All updates</h2><DesignUpdates updates={design.updates} customer={customer.name} /></section>}
      </div>
    </div>
  );
}

export default function AdminDesignPage({ params }: PageProps<"/admin/designs/[id]">) {
  return <DataPage><DesignWork params={params} /></DataPage>;
}
