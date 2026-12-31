import type { Metadata } from "next";
import { Suspense } from "react";
import { JoinForm } from "@/components/account/join-form";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Help plan an event", robots: { index: false } };

async function Form() {
  return <JoinForm signedInAs={(await currentUser())?.name} />;
}

export default function JoinPage() {
  return (
    <div className="page-width py-10 md:py-16">
      <div className="max-w-lg">
        <h1 className="text-4xl md:text-5xl">Help plan an event</h1>
        <p className="mt-3">You can manage the guest list, tables, checklist and budget with the hosts. You cannot see or make payments.</p>
        <Suspense fallback={<p className="mt-6">Loading…</p>}><Form /></Suspense>
      </div>
    </div>
  );
}
