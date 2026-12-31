"use client";

import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/page";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { whatsappLink } from "@/lib/whatsapp";

type Member = { id: string; name: string; joined: boolean; email?: string; expired: boolean };

export function Members({ members }: { members: Member[] }) {
  const [link, setLink] = useState<{ name: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const { busy, error, save } = useSave();
  return (
    <div className="grid grid-cols-1 gap-6">
      {link && (
        <Card className="grid grid-cols-1 gap-3 border-indigo">
          <h2 className="text-2xl wrap-anywhere">Send this link to {link.name}</h2>
          <p>It works once, for 14 days. We show it only now, so send it before you leave this page.</p>
          <p className="bg-mist p-3 break-all select-all">{link.url}</p>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappLink(`Hello ${link.name}, please help me plan our event on WedVibe:\n${link.url}`)} target="_blank" rel="noopener noreferrer" className={buttonClass()}>Send on WhatsApp</a>
            <Button variant="secondary" onClick={() => navigator.clipboard.writeText(link.url).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy link"}</Button>
          </div>
        </Card>
      )}
      <Card>
        <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const name = String(new FormData(form).get("name") ?? "");
          save(async () => {
            const { token } = await callApi<{ token: string }>("/api/members", "POST", { name });
            // After "#", so the secret part never reaches server logs.
            setLink({ name, url: `${window.location.origin}/join#${token}` });
            setCopied(false);
            form.reset();
          });
        }}>
          <TextField label="Name of your partner or family member" name="name" maxLength={80} autoComplete="off" />
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={busy} className="justify-self-start">{busy ? "Making…" : "Make an invitation link"}</Button>
        </form>
      </Card>
      {members.length > 0 && (
        <ul className="divide-y divide-line border-y border-line">
          {members.map((member) => (
            <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0"><p className="font-semibold wrap-anywhere">{member.name}</p>{member.email && <p className="wrap-anywhere text-ink-soft">{member.email}</p>}</div>
              <div className="flex items-center gap-2">
                <StatusBadge tone={member.joined ? "good" : member.expired ? "bad" : "wait"}>{member.joined ? "Joined" : member.expired ? "Link expired" : "Invited"}</StatusBadge>
                <Button variant="quiet" disabled={busy} aria-label={`Remove ${member.name}`} onClick={() => { if (window.confirm(`Remove ${member.name}? They can no longer see your guests or plans.`)) save(() => callApi(`/api/members/${member.id}`, "DELETE")); }}>Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function LeaveButton({ id, owner }: { id: string; owner: string }) {
  const { busy, error, save } = useSave();
  return <><Button variant="quiet" disabled={busy} aria-label={`Stop helping ${owner}`} onClick={() => { if (window.confirm(`Stop helping ${owner}?`)) save(() => callApi(`/api/members/${id}`, "DELETE")); }}>Stop helping</Button><ErrorText>{error}</ErrorText></>;
}
