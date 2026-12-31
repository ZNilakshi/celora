"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";

/** Joins with the signed-in account, or signs in or up first without leaving the page. */
export function JoinForm({ signedInAs }: { signedInAs?: string }) {
  const [has, setHas] = useState<"new" | "old">("new");
  const [ready, setReady] = useState(Boolean(signedInAs));
  const { busy, error, run } = useAction();
  const join = async () => {
    const token = window.location.hash.slice(1);
    if (!token) throw new Error("Open the full link you were sent.");
    await callApi("/api/join", "POST", { token });
    // A full load, so every page shows the new account.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/app");
  };
  if (ready) return <Card className="mt-6 grid justify-items-start gap-4">{signedInAs && <p>You are signed in as <strong>{signedInAs}</strong>.</p>}<ErrorText>{error}</ErrorText><Button disabled={busy} onClick={() => run(join)}>{busy ? "Joining…" : "Join and help"}</Button></Card>;
  return (
    <Card className="mt-6 grid grid-cols-1 gap-5">
      <ChipGroup label="Account" options={[{ value: "new", label: "I am new here" }, { value: "old", label: "I have an account" }]} value={has} onChange={setHas} />
      <form key={has} className="grid grid-cols-1 gap-5" onSubmit={(event) => {
        event.preventDefault();
        const input = Object.fromEntries(new FormData(event.currentTarget));
        run(async () => {
          await callApi(has === "new" ? "/api/auth/sign-up" : "/api/auth/sign-in", "POST", input);
          setReady(true); // if joining fails now, the next try does not make a second account
          await join();
        });
      }}>
        {has === "new" && <><TextField label="Your name" name="name" autoComplete="name" maxLength={80} required /><TextField label="Phone" name="phone" type="tel" autoComplete="tel" required /></>}
        <TextField label="Email" name="email" type="email" autoComplete="email" required />
        <TextField label="Password" name="password" type="password" autoComplete={has === "new" ? "new-password" : "current-password"} minLength={has === "new" ? 8 : undefined} hint={has === "new" ? "At least 8 characters" : undefined} required />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Joining…" : "Join and help"}</Button>
      </form>
    </Card>
  );
}
