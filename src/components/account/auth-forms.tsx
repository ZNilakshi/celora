"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";

const values = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
};
const textLink = "flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-4";

export function SignInForm({ next }: { next?: string }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  return (
    <Card className="mt-6">
      <form className="grid gap-5" onSubmit={(event) => {
        const input = values(event);
        run(async () => {
          const { role } = await callApi<{ role: string }>("/api/auth/sign-in", "POST", input);
          router.push(next ?? (role === "admin" ? "/admin" : "/app"));
          router.refresh();
        });
      }}>
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField label="Password" name="password" type="password" autoComplete="current-password" required />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
        <Link href="/forgot" className={textLink}>I forgot my password</Link>
      </form>
    </Card>
  );
}

export function ForgotForm() {
  const { busy, error, run } = useAction();
  const [sent, setSent] = useState(false);
  if (sent) return <Card className="mt-6"><p role="status">If that email has an account, we have sent a link to choose a new password. It works for one hour.</p></Card>;
  return (
    <Card className="mt-6">
      <form className="grid gap-5" onSubmit={(event) => {
        const input = values(event);
        run(async () => {
          await callApi("/api/auth/forgot", "POST", input);
          setSent(true);
        });
      }}>
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send the link"}</Button>
      </form>
    </Card>
  );
}

export function ResetForm() {
  const { busy, error, run } = useAction();
  const [done, setDone] = useState(false);
  if (done) return <Card className="mt-6"><p role="status">Your password is changed.</p><Link href="/sign-in" className={textLink}>Sign in</Link></Card>;
  return (
    <Card className="mt-6">
      <form className="grid gap-5" onSubmit={(event) => {
        const { password } = values(event);
        run(async () => {
          // The token sits after "#", so it never reaches server logs.
          const token = window.location.hash.slice(1);
          if (!token) throw new Error("Open the full link from your email.");
          await callApi("/api/auth/reset", "POST", { token, password });
          setDone(true);
        });
      }}>
        <TextField label="New password" name="password" type="password" autoComplete="new-password" minLength={8} hint="At least 8 characters" required />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}</Button>
      </form>
    </Card>
  );
}

export function SignOutButton() {
  const { busy, error, run } = useAction();
  return (
    <>
      <Button variant="secondary" disabled={busy} onClick={() => run(async () => {
        await callApi("/api/auth/sign-out", "POST");
        // A full load clears every private page kept in memory.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/");
      })}>Sign out</Button>
      <ErrorText>{error}</ErrorText>
    </>
  );
}
