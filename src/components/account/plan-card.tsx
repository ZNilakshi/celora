"use client";

import { useState, type ReactNode } from "react";
import { DesignRequestButton, type Contact } from "@/components/site/design-request";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, ButtonLink } from "@/components/ui/button";
import { ChevronIcon } from "@/components/ui/icons";
import { ErrorText, useSave } from "@/components/ui/submit";
import { formatLkr, hasTwoDesigns, planItems, type Plan } from "@/config/plans";
import { callApi } from "@/lib/api-client";

/** The one chosen plan, with a way to change it. */
export function PlanCard({ eventId, type, plan, options, paidPlanId, contact, ideaBelow = false, locked = false, children }: { /** More to do, beside "Change plan". */ children?: ReactNode; eventId: string; /** "wedding", "birthday" and so on. */ type: string; plan: Plan; options: Plan[]; paidPlanId?: string; contact: Contact; /** Home has its own place for the idea, lower on the page. */ ideaBelow?: boolean; /** True while a payment is being checked. */ locked?: boolean }) {
  const [open, setOpen] = useState(false);
  const canChange = !locked && options.length > 1;
  return (
    <section aria-label="Your plan" className="grid w-full min-w-0 grid-cols-1 content-start gap-3 rounded-3xl border border-line bg-white p-5 md:p-7">
      <div>
        <div><h3 className="text-2xl">{plan.name} plan</h3><p>{formatLkr(plan.price)}{plan.id === paidPlanId && ", paid"} · {plan.whatYouGet}</p></div>
      </div>
      <details className="group">
        <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1 font-semibold [&::-webkit-details-marker]:hidden">What you get<span aria-hidden="true" className="group-open:rotate-180"><ChevronIcon /></span></summary>
        <ul className="grid gap-x-6 gap-y-2 pt-1 pb-2 sm:grid-cols-2">
          {planItems(plan, type).map((item) => <li key={item} className="flex gap-2"><span aria-hidden="true" className="font-bold text-ink-soft">✓</span>{item}</li>)}
        </ul>
      </details>
      {paidPlanId && plan.id !== paidPlanId && <p>You pay only the difference.</p>}
      {plan.customDesign && !ideaBelow && <p>This is a customized service. Tell us your idea, and we will contact you soon.</p>}
      <div className="flex flex-wrap gap-2">
        {plan.customDesign && !ideaBelow && (hasTwoDesigns(plan.id) ? <ButtonLink href={`/app?event=${eventId}`} variant="secondary">Tell us your idea on Home</ButtonLink> : <DesignRequestButton key={plan.id} planId={plan.id} contact={contact} eventId={eventId} />)}
        {canChange && <Button variant="secondary" onClick={() => setOpen(true)}>{paidPlanId ? "Upgrade plan" : "Change plan"}</Button>}
        {children}
      </div>
      {open && <PlanSheet type={type} eventId={eventId} chosen={plan.id} options={options} paidPlanId={paidPlanId} onClose={() => setOpen(false)} />}
    </section>
  );
}

function PlanSheet({ type, eventId, chosen, options, paidPlanId, onClose }: { type: string; eventId: string; chosen: string; options: Plan[]; paidPlanId?: string; onClose: () => void }) {
  const [planId, setPlanId] = useState(chosen);
  const { busy, error, save } = useSave();
  return (
    <BottomSheet open onClose={onClose} title={paidPlanId ? "Upgrade plan" : "Change plan"}>
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => { event.preventDefault(); save(() => callApi(`/api/events/${eventId}/plan`, "PUT", { planId }), onClose); }}>
        <fieldset className="grid min-w-0 grid-cols-1 gap-3">
          <legend className="sr-only">Plan</legend>
          {options.map((option) => (
            <label key={option.id} className="flex min-h-14 items-start gap-3 border border-line bg-white px-4 py-3 has-checked:border-violet has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-indigo">
              <input type="radio" name="plan" value={option.id} checked={option.id === planId} onChange={() => setPlanId(option.id)} className="mt-1 size-5 shrink-0 accent-violet" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <strong>{option.name}{option.id === paidPlanId && " (paid)"}</strong>
                  <span className="font-display text-lg whitespace-nowrap">{formatLkr(option.price)}</span>
                </span>
                {option.whatYouGet}
                {planItems(option, type).map((item) => <span key={item} className="block text-ink-soft">✓ {item}</span>)}
              </span>
            </label>
          ))}
        </fieldset>
        {paidPlanId && <p>You pay only the difference.</p>}
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Use this plan"}</Button>
      </form>
    </BottomSheet>
  );
}
