import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SignInForm } from "@/components/account/auth-forms";
import { ButtonLink } from "@/components/ui/button";
import { currentUser } from "@/server/session";

export const metadata: Metadata = { title: "Sign in" };

/** Only paths on this website, never another address. */
const safeNext = (next: unknown) => (typeof next === "string" && /^\/(sign-up|app|albums\/request)([/?]|$)/.test(next) ? next : undefined);

async function Form({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const next = safeNext((await searchParams).next);
  const user = await currentUser();
  if (user) redirect(next ?? (user.role === "admin" ? "/admin" : "/app"));
  const forPhotos = next?.startsWith("/albums");
  return (
    <>
      <SignInForm next={next} />
      <p className="mt-6">New to WedVibe?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {!forPhotos && <ButtonLink href="/sign-up" variant="secondary">Create your invitation</ButtonLink>}
        <ButtonLink href={forPhotos && next ? next : "/albums/request"} variant="secondary">Ask for a photo website</ButtonLink>
      </div>
    </>
  );
}

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className="page-width py-10 md:py-16">
      <div className="max-w-lg">
        <h1 className="text-4xl md:text-5xl">Sign in</h1>
        <Suspense fallback={<p className="mt-6">Loading…</p>}><Form searchParams={searchParams} /></Suspense>
      </div>
    </div>
  );
}
