"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SelectField, TextArea } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";

export function SupportForm({ topics }: { topics: readonly string[] }) {
  const { busy, error, save } = useSave();
  const [sent, setSent] = useState(false);
  if (sent) return <Card className="grid justify-items-start gap-3"><p role="status" className="font-display text-2xl">Your message is sent</p><p>We will contact you by phone or email.</p><Button variant="secondary" onClick={() => setSent(false)}>Write another</Button></Card>;
  return (
    <Card>
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => { event.preventDefault(); const input = Object.fromEntries(new FormData(event.currentTarget)); save(() => callApi("/api/support", "POST", input), () => setSent(true)); }}>
        <SelectField label="What is it about?" name="topic" options={topics.map((topic) => [topic, topic] as const)} />
        <TextArea label="Your message" name="text" rows={5} maxLength={2000} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy} className="justify-self-start">{busy ? "Sending…" : "Send message"}</Button>
      </form>
    </Card>
  );
}
