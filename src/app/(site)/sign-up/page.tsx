import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PhoneView } from "@/components/site/devices";
import { CreateForm } from "@/components/studio/create-form";
import { Arrow } from "@/components/ui/arrow";
import { PLANS } from "@/config/plans";
import { templates } from "@/generated/templates";
import { currentUser } from "@/server/session";
import { FormPage } from "@/components/site/form-page";
import pale from "@/components/site/flowers/pink.webp";

export const metadata: Metadata = { title: "Create your invitation" };

/** The first question. Each answer starts with a design for that event. */
const KINDS = [
  ["Wedding", "wedding/araliya"], ["Homecoming", "wedding/midnight", "&event=homecoming"], ["Birthday", "birthday/monara"], ["Corporate event", "corporate/meridian"], ["Baby shower", "baby-shower/sihina"],
] as const;
const tile = "group relative block h-36 overflow-hidden rounded-2xl p-4 font-display text-2xl leading-tight text-violet-deep md:h-44 md:p-5 md:text-3xl";

function Kinds() {
  return (
    <section>
      <h2 className="text-3xl text-violet-deep">What is it for?</h2>
      <ul aria-label="Kinds of events" className="mt-5 grid grid-cols-2 gap-3 md:gap-4">
        {KINDS.map(([name, id, more = ""]) => (
          <li key={name}>
            <Link href={`/sign-up?template=${encodeURIComponent(id)}${more}`} className={`${tile} bg-white`}>
              <span className="relative block max-w-[7ch]">{name}</span>
              <span aria-hidden="true" className="absolute inset-0 block transition-transform duration-300 group-hover:-translate-y-1.5 motion-reduce:transition-none"><PhoneView src={templates.find((t) => t.id === id)!.thumbnail} sizes="6rem" className="top-[42%] right-[7%] w-[34%]" /></span>
              <Arrow className="absolute bottom-3 left-3 size-9 md:bottom-4 md:left-4" />
            </Link>
          </li>
        ))}
        <li>
          <Link href="/albums" className={`${tile} bg-(--butter)`}>
            Photo website
            <Arrow tone="white" className="absolute bottom-3 left-3 size-9 md:bottom-4 md:left-4" />
          </Link>
        </li>
      </ul>
      <p className="mt-4">Or <Link href="/designs" className="inline-flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-4">look at the designs first</Link></p>
    </section>
  );
}

async function Create({ searchParams }: Pick<PageProps<"/sign-up">, "searchParams">) {
  const { template: templateId, plan: planId, event } = await searchParams;
  const plan = PLANS.find((item) => item.id === planId && !item.retired);
  if (!plan && !templates.some((t) => t.id === templateId)) return <Kinds />;
  const template = templates.find((t) => t.id === templateId) ?? templates.find((t) => t.category === (plan?.group ?? "wedding"))!;
  const user = await currentUser();
  return (
    <>
      <p className="mt-3">Design: <strong>{template.name}</strong>. You can switch to another one while editing.</p>
      {plan?.group === template.category && <p>Plan: <strong>{plan.name}</strong>. You can change it before you pay.</p>}
      <p><Link href="/sign-up" className="inline-flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-4">It is for another event</Link></p>
      <CreateForm key={`${template.id} ${event}`} planId={plan?.group === template.category ? plan.id : undefined} templateId={template.id} category={template.category} homecoming={event === "homecoming" && template.category === "wedding"} signedIn={Boolean(user)} />
    </>
  );
}

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <FormPage title="Create your invitation" tint="#e9e4e6" tulip={pale}>
      <Suspense fallback={<p className="mt-3">Loading…</p>}><Create searchParams={searchParams} /></Suspense>
    </FormPage>
  );
}
