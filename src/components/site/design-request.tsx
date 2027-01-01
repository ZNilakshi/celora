"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { WhatsAppUs } from "@/components/ui/whatsapp";
import { CUSTOM_DESIGN_PLANS, hasTwoDesigns, PLAN_GROUP_LABELS } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import type { BriefPart } from "@/lib/design";

export type Contact = { name: string; phone: string };
const KINDS = CUSTOM_DESIGN_PLANS.filter((plan) => !plan.retired);
const IDEA = "Hello Celora, I would like a design of my own. My idea: ";
const BOTH: BriefPart[] = [{ type: "wedding" }, { type: "homecoming" }];

/**
 * Short on purpose, as the owner asked: who, a phone number and the idea. The team calls and asks the rest.
 * Customers with an account write only the idea. Keep it outside other forms.
 */
export function DesignRequestSheet({ planId, contact, eventId, parts, onClose }: { /** The invitation it is for, so its progress appears on Home. */ eventId?: string; /** What is still to ask, when the invitation has a plan with two designs. */ parts?: BriefPart[]; /** Asks what it is for when left out. */ planId?: string; contact?: Contact; onClose: () => void }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const [plan, setPlan] = useState(planId ?? KINDS[0].id);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [opening, startOpening] = useTransition();
  const known = Boolean(contact?.name && contact.phone);
  const asked = hasTwoDesigns(plan) ? parts ?? (eventId ? [] : BOTH) : [];
  return (
    <BottomSheet open onClose={onClose} title={sentTo ? "Thank you" : "Tell us your idea"}>
      {sentTo ? (
        <div className="grid justify-items-start gap-4">
          <p role="status" className="wrap-anywhere">We have your idea. We will contact you soon on <strong>{sentTo}</strong>.</p>
          <div className="flex flex-wrap gap-3"><Button onClick={onClose}>Done</Button><WhatsAppUs message={IDEA}>Write to us now</WhatsAppUs></div>
        </div>
      ) : (
        <form noValidate className="grid grid-cols-1 gap-5" onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const value = (name: string) => String(form.get(name) ?? "").trim();
          const phone = known ? `+${contact!.phone}` : value("phone");
          const names = asked.length ? asked.map(({ type }) => type) : ["idea"];
          const ideas = names.filter((name) => value(name));
          run(async () => {
            if (!ideas.length) throw new Error("Write a few words about your idea");
            await callApi("/api/design-request", "POST", { planId: plan, name: known ? contact!.name : value("name"), phone, eventId, ...Object.fromEntries(ideas.map((name) => [name, value(name)])) });
            // With an invitation, the idea opens the conversation with the team.
            if (eventId) return startOpening(() => router.push(`/app/design/${asked.find(({ type, id }) => id && ideas.includes(type))?.id ?? eventId}`));
            setSentTo(phone);
          });
        }}>
          <p>A few words are enough. We call you and ask the rest.</p>
          {!planId && (
            <fieldset className="min-w-0">
              <legend className="mb-2 font-semibold">What is it for?</legend>
              <div className="grid grid-cols-2 gap-2">
                {KINDS.map(({ id, group }) => (
                  <label key={id} className="flex min-h-12 items-center justify-center rounded-xl border border-violet/40 bg-white px-3 py-2 text-center leading-tight font-semibold text-violet has-checked:border-(--sun) has-checked:bg-(--sun) has-checked:text-violet-deep has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo">
                    <input type="radio" name="kind" checked={id === plan} onChange={() => setPlan(id)} className="sr-only" />{PLAN_GROUP_LABELS[group]}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {!known && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <TextField label="Your name" name="name" defaultValue={contact?.name} maxLength={80} autoComplete="name" />
              <TextField label="Phone number" name="phone" type="tel" defaultValue={contact?.phone && `+${contact.phone}`} maxLength={40} autoComplete="tel" />
            </div>
          )}
          {asked.map(({ type }, i) => <TextArea key={type} label={`Your idea for the ${type}${i ? " (optional)" : ""}`} name={type} rows={3} maxLength={2000} hint={i ? undefined : "Colours, a theme, or anything you like"} />)}
          {asked.length === 0 && <TextArea label="Your idea" name="idea" rows={4} maxLength={2000} hint="Colours, a theme, or anything you like" />}
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={busy || opening}>{busy || opening ? "Sending…" : "Send my idea"}</Button>
          <WhatsAppUs message={IDEA}>Or tell us on WhatsApp</WhatsAppUs>
        </form>
      )}
    </BottomSheet>
  );
}

export function DesignRequestButton({ planId, contact, eventId, parts, variant = "secondary" }: { variant?: ButtonVariant; eventId?: string; parts?: BriefPart[]; planId?: string; contact?: Contact }) {
  const [open, setOpen] = useState(false);
  return <><Button variant={variant} onClick={() => setOpen(true)}>Tell us your idea</Button>{open && <DesignRequestSheet planId={planId} contact={contact} eventId={eventId} parts={parts} onClose={() => setOpen(false)} />}</>;
}
