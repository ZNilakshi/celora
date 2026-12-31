import Link from "next/link";
import { ApproveButton, DesignChat } from "@/components/design/design-chat";
import { DesignProgress } from "@/components/design/design-progress";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { STAGE_NEXT } from "@/lib/design";
import { coupleNames, eventLabel } from "@/lib/draft";
import { orNotFound } from "@/server/page-data";
import { myDesign } from "@/server/services/designs";
import { pageUser } from "@/server/session";

async function CustomDesign({ params }: Pick<PageProps<"/app/design/[id]">, "params">) {
  const { event, design, projects } = await orNotFound(myDesign(await pageUser(), (await params).id));
  const type = eventLabel(event.draft).toLowerCase();
  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <Link href="/app" className="inline-flex min-h-11 items-center underline underline-offset-4">Back to Home</Link>
        <h1 className="text-4xl md:text-5xl">{projects.length > 1 ? `Your ${type} design` : "Your own design"}</h1>
        <p className="mt-2 wrap-break-word">{coupleNames(event.draft)}, {type}</p>
      </div>
      {projects.length > 1 && (
        <nav aria-label="Your designs" className="flex flex-wrap gap-2">
          {projects.map(({ id, label, started }) => started
            ? <Link key={id} href={`/app/design/${id}`} aria-current={id === event.id ? "page" : undefined} className={buttonClass(id === event.id ? "primary" : "secondary")}>{label} design</Link>
            : <Link key={id} href="/app" className={buttonClass("secondary")}>{label} design: start it on Home</Link>)}
        </nav>
      )}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <Card className="grid grid-cols-1 gap-5">
          <h2 className="text-2xl">Progress</h2>
          <DesignProgress design={design} />
          {design.stage === "review" && <ApproveButton eventId={design.eventId} />}
          <div className="border-t border-line pt-4">
            <h3 className="text-xl">What happens next</h3>
            <ol className="mt-2 grid list-decimal gap-2 pl-5">{STAGE_NEXT[design.stage].map((line) => <li key={line}>{line}</li>)}</ol>
          </div>
          <ButtonLink href={`/app/studio/${event.id}`} variant="secondary" className="justify-self-start">Edit names, date and venue</ButtonLink>
        </Card>
        <Card className="grid grid-cols-1 gap-5">
          <h2 className="text-2xl">Messages with our team</h2>
          <DesignChat eventId={design.eventId} stage={design.stage} updates={design.updates} />
        </Card>
      </div>
    </div>
  );
}

export default function CustomDesignPage({ params }: PageProps<"/app/design/[id]">) {
  return <DataPage><CustomDesign params={params} /></DataPage>;
}
