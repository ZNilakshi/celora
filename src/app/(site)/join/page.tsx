import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinForm } from "@/components/account/join-form";
import { currentUser } from "@/server/session";
import { FormPage } from "@/components/site/form-page";
import pale from "@/components/site/flowers/pink.webp";

export const metadata: Metadata = { title: "Help plan an event", robots: { index: false } };

async function Form() {
  return <JoinForm signedInAs={(await currentUser())?.name} />;
}

export default function JoinPage() {
  return (
    <FormPage title="Help plan an event" text="You can manage the guest list, tables, checklist and budget with the hosts. You cannot see or make payments." tint="#e1ebf1" tulip={pale}>
      <Suspense fallback={<p className="mt-6">Loading…</p>}><Form /></Suspense>
    </FormPage>
  );
}
