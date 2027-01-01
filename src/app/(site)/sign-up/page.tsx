import type { Metadata } from "next";
import { Suspense } from "react";
import { CreateForm } from "@/components/studio/create-form";
import { PLANS } from "@/config/plans";
import { templates } from "@/generated/templates";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Create your invitation" };

async function Create({ searchParams }: Pick<PageProps<"/sign-up">, "searchParams">) {
  const { template: templateId, plan: planId, event } = await searchParams;
  const plan = PLANS.find((item) => item.id === planId && !item.retired);
  const template = templates.find((t) => t.id === templateId) ?? templates.find((t) => t.category === (plan?.group ?? "wedding"))!;
  const user = await currentUser();
  return (
    <>
      <p className="mt-3">Design: <strong>{template.name}</strong>. You can switch to another one while editing.</p>
      {plan?.group === template.category && <p>Plan: <strong>{plan.name}</strong>. You can change it before you pay.</p>}
      <CreateForm key={`${template.id} ${event}`} planId={plan?.group === template.category ? plan.id : undefined} templateId={template.id} category={template.category} homecoming={event === "homecoming" && template.category === "wedding"} signedIn={Boolean(user)} />
    </>
  );
}

export default function SignUpPage({ searchParams }: PageProps<"/sign-up">) {
  return (
    <div className="page-width py-10 md:py-16">
      <div className="max-w-lg">
        <h1 className="text-4xl md:text-5xl">Create your invitation</h1>
        <Suspense fallback={<p className="mt-3">Loading…</p>}><Create searchParams={searchParams} /></Suspense>
      </div>
    </div>
  );
}
