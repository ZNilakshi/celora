"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, type ButtonVariant } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { CUSTOM_DESIGN_PLANS, fullPlanName, hasTwoDesigns } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import type { BriefPart } from "@/lib/design";

export type Contact = { name: string; phone: string };
/** Plans for the same kind of event, or all of them when none is chosen yet. */
function planChoices(planId?: string) {
  const group = CUSTOM_DESIGN_PLANS.find((plan) => plan.id === planId)?.group;
  return CUSTOM_DESIGN_PLANS.filter((plan) => (!group || plan.group === group) && (!plan.retired || plan.id === planId)).map((plan) => [plan.id, fullPlanName(plan)] as const);
}
const EMPTY: BriefPart[] = (["wedding", "homecoming"] as const).map((type) => ({ type, date: "", time: "09:00", venueName: "", venueAddress: "" }));

/** One event's details and the idea for its design. */
function PartFields({ part, needed }: { part: BriefPart; /** The date and venue are needed to make the invitation. */ needed: boolean }) {
  const { type } = part;
  const optional = needed ? "" : ", if you know it";
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <TextField type="date" label={`Date of the ${type}${optional}`} name={`${type}.date`} defaultValue={part.date} />
      <TextField type="time" label={`Start time of the ${type}`} name={`${type}.time`} defaultValue={part.time} />
      <TextField label={`Venue of the ${type}${optional}`} name={`${type}.venueName`} defaultValue={part.venueName} maxLength={80} autoComplete="off" />
      <TextField label={`Town of the ${type} (optional)`} name={`${type}.venueAddress`} defaultValue={part.venueAddress} maxLength={120} autoComplete="off" />
      <div className="sm:col-span-2"><TextArea label={`Your idea for the ${type}`} name={`${type}.idea`} rows={4} maxLength={2000} hint="Colours, a theme, or anything you like" /></div>
    </div>
  );
}

/**
 * Customers on a customized plan tell us their idea, and the team contacts them. Keep it outside other forms.
 * A plan with two designs asks for the wedding and the homecoming together.
 */
export function DesignRequestSheet({ planId, contact, eventId, parts, onClose }: { /** The invitation it is for, so its progress appears on Home. */ eventId?: string; /** What is still to ask, when the invitation has a plan with two designs. */ parts?: BriefPart[]; planId?: string; contact?: Contact; onClose: () => void }) {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const choices = planChoices(planId);
  const [plan, setPlan] = useState(planId ?? choices[0][0]);
  const [later, setLater] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [opening, startOpening] = useTransition();
  const asked = hasTwoDesigns(plan) ? parts ?? (eventId ? [] : EMPTY) : [];
  // The homecoming may not be decided yet, but never leave the form without a question.
  const canSkip = (part: BriefPart) => !part.id && asked.length > 1 && part.type === asked[1].type;
  return (
    <BottomSheet open onClose={onClose} title={sentTo ? "Thank you" : "Tell us your idea"}>
      {sentTo ? (
        <div className="grid justify-items-start gap-4">
          <p role="status" className="wrap-anywhere">We have your idea. We will contact you soon on <strong>{sentTo}</strong>.</p>
          <Button onClick={onClose}>Done</Button>
        </div>
      ) : (
        <form noValidate className="grid grid-cols-1 gap-5" onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const value = (name: string) => String(form.get(name) ?? "");
          const sent = asked.filter((part) => !(later && canSkip(part)));
          run(async () => {
            await callApi("/api/design-request", "POST", {
              planId: plan, name: value("name"), phone: value("phone"), eventId,
              ...(asked.length ? { couple: value("couple") } : { idea: value("idea") }),
              ...Object.fromEntries(sent.map(({ type }) => [type, Object.fromEntries(["date", "time", "venueName", "venueAddress", "idea"].map((key) => [key, value(`${type}.${key}`)]))])),
            });
            // With an invitation, the idea opens the conversation with the team.
            if (eventId) return startOpening(() => router.push(`/app/design/${sent.length === 1 ? sent[0].id ?? eventId : eventId}`));
            setSentTo(value("phone"));
          });
        }}>
          <p>{asked.length > 1 ? "Your wedding and your homecoming each get their own design. Tell us about both here, and we will contact you soon." : "We create a different design just for you. Leave your phone number and your idea, and we will contact you soon."}</p>
          {!parts && <SelectField label="Plan" name="planId" value={plan} onChange={(event) => setPlan(event.target.value)} options={choices} />}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField label="Your name" name="name" defaultValue={contact?.name} maxLength={80} autoComplete="name" />
            <TextField label="Phone number" name="phone" type="tel" defaultValue={contact?.phone && `+${contact.phone}`} maxLength={40} autoComplete="tel" />
          </div>
          {asked.length > 0 && !eventId && <TextField label="Names of the couple (optional)" name="couple" maxLength={80} autoComplete="off" />}
          {asked.map((part) => (
            <fieldset key={part.type} className="min-w-0 border border-line bg-white p-4">
              <legend className="px-2 font-display text-2xl first-letter:uppercase">{part.type}</legend>
              {canSkip(part) && (
                <label className="mb-3 flex min-h-11 items-center gap-3">
                  <input type="checkbox" checked={later} onChange={(event) => setLater(event.target.checked)} className="size-5 shrink-0 accent-violet" />
                  I will add the {part.type} later
                </label>
              )}
              {!(later && canSkip(part)) && <PartFields part={part} needed={Boolean(eventId)} />}
            </fieldset>
          ))}
          {asked.length === 0 && <TextArea label="Your idea" name="idea" rows={5} maxLength={2000} hint="Colours, a theme, a photo album, or anything you like" />}
          <ErrorText>{error}</ErrorText>
          <Button type="submit" disabled={busy || opening}>{busy || opening ? "Sending…" : "Send my idea"}</Button>
        </form>
      )}
    </BottomSheet>
  );
}

export function DesignRequestButton({ planId, contact, eventId, parts, variant = "secondary" }: { variant?: ButtonVariant; eventId?: string; parts?: BriefPart[]; planId?: string; contact?: Contact }) {
  const [open, setOpen] = useState(false);
  return <><Button variant={variant} onClick={() => setOpen(true)}>Tell us your idea</Button>{open && <DesignRequestSheet planId={planId} contact={contact} eventId={eventId} parts={parts} onClose={() => setOpen(false)} />}</>;
}
