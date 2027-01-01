"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { VenueFields } from "@/components/ui/venue-fields";
import { callApi } from "@/lib/api-client";
import { createDraft, isDate, isTime } from "@/lib/draft";
import { EVENT_KINDS, isCoupleEvent } from "@/lib/event-types";
import type { EventType } from "@/lib/invitation";
import type { TemplateCategory } from "@/lib/templates";

const EVENTS = [
  { value: "wedding", label: "Wedding" },
  { value: "homecoming", label: "Homecoming" },
] as const;
const EMPTY = { first: "", second: "", detail: "", date: "", time: "", venueName: "", venueAddress: "", name: "", phone: "", email: "", password: "" };
type Values = typeof EMPTY;

function check(step: number, values: Values, eventType: EventType) {
  const found: Partial<Values> = {};
  if (step === 1) {
    const kind = EVENT_KINDS[eventType];
    for (const name of ["first", "second", "detail"] as const) if (kind[name]?.missing && !values[name].trim()) found[name] = kind[name].missing;
    if (kind.detail?.digits && !/^\d{0,3}$/.test(values.detail.trim())) found.detail = "Enter the age in numbers, or leave it empty";
  } else if (step === 2) {
    if (!isDate(values.date)) found.date = "Choose the date";
    if (!isTime(values.time)) found.time = "Choose the start time";
    if (!values.venueName.trim()) found.venueName = "Enter the venue";
  } else {
    if (!values.name.trim()) found.name = "Enter your name";
    if (values.phone.replace(/\D/g, "").length < 10) found.phone = "Enter all 10 digits, such as 077 123 4567";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = "Enter a valid email";
    if (values.password.length < 8) found.password = "Use at least 8 characters";
  }
  return found;
}

export function CreateForm({ templateId, category, homecoming = false, planId, signedIn }: { /** Start with Homecoming chosen. */ homecoming?: boolean; planId?: string; templateId: string; category: TemplateCategory; signedIn: boolean }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [hasAccount, setHasAccount] = useState(signedIn);
  const [eventType, setEventType] = useState<EventType>(homecoming ? "homecoming" : category);
  const [values, setValues] = useState({ ...EMPTY, time: EVENT_KINDS[category].startTime });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const { busy: saving, error, run } = useAction();
  // Stays busy until the studio opens, so a second tap cannot create a second invitation.
  const [opening, startOpening] = useTransition();
  const busy = saving || opening;
  const kind = EVENT_KINDS[eventType];
  const steps = signedIn ? 2 : 3;

  const field = (name: keyof Values) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => {
      setValues({ ...values, [name]: event.target.value });
      setErrors({ ...errors, [name]: undefined });
    },
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = check(step, values, eventType);
    if (Object.keys(found).length) return setErrors(found);
    if (step < steps) return setStep(step + 1);
    run(async () => {
      if (!hasAccount) {
        const { name, phone, email, password } = values;
        await callApi("/api/auth/sign-up", "POST", { name, phone, email, password });
        setHasAccount(true); // a second try after an error must not sign up again
      }
      const draft = createDraft({
        templateId, eventType,
        names: [values.first.trim(), values.second.trim()],
        ...(kind.detail && { detail: values.detail.trim() }),
        date: values.date, time: values.time,
        venueName: values.venueName.trim(), venueAddress: values.venueAddress.trim(),
      });
      const { id } = await callApi<{ id: string }>("/api/events", "POST", { draft, planId });
      startOpening(() => router.push(`/app/studio/${id}`));
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6">
      <Card className="grid gap-5">
        <h2 className="text-2xl">{[kind.question, "When and where?", "Your account"][step - 1]}</h2>
        {step === 1 && (
          <>
            {isCoupleEvent(eventType) && <ChipGroup label="Event type" options={EVENTS} value={eventType} onChange={setEventType} />}
            <TextField label={kind.first.label} maxLength={40} autoComplete="off" {...field("first")} />
            {kind.second && <TextField label={kind.second.label} maxLength={40} autoComplete="off" {...field("second")} />}
            {kind.detail && <TextField label={kind.detail.label} hint={kind.detail.hint} maxLength={kind.detail.max} inputMode={kind.detail.digits && "numeric"} autoComplete="off" {...field("detail")} />}
          </>
        )}
        {step === 2 && (
          <>
            <TextField type="date" label="Date" {...field("date")} />
            <TextField type="time" label="Start time" {...field("time")} />
            <VenueFields name={values.venueName} address={values.venueAddress} error={errors.venueName} onChange={(changes) => setValues({ ...values, ...changes })} />
          </>
        )}
        {step === 3 && (
          <>
            <p>This saves your invitation, so you can open it on any device.</p>
            <TextField label="Your name" autoComplete="name" maxLength={80} {...field("name")} />
            <TextField label="Phone" type="tel" autoComplete="tel" hint="We call or message only about your order" {...field("phone")} />
            <TextField label="Email" type="email" autoComplete="email" {...field("email")} />
            <TextField label="Password" type="password" autoComplete="new-password" hint="At least 8 characters" {...field("password")} />
          </>
        )}
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" className="flex-1" disabled={busy}>{busy ? "Creating…" : step < steps ? "Next" : "Create invitation"}</Button>
          {step > 1 && <Button variant="secondary" disabled={busy} onClick={() => setStep(step - 1)}>Back</Button>}
        </div>
      </Card>
      <p className="mt-3 text-ink-soft">Step {step} of {steps}. Creating and previewing is free.</p>
      {!signedIn && (
        <Link href={`/sign-in?next=${encodeURIComponent(`/sign-up?template=${templateId}${planId ? `&plan=${planId}` : ""}${homecoming ? "&event=homecoming" : ""}`)}`} className="flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-4">
          I already have an account
        </Link>
      )}
    </form>
  );
}
