"use client";

import { useState } from "react";
import { useOrigin } from "@/components/guests/guest-list";
import { ReplySheet } from "@/components/guests/guest-sheets";
import { ReplyDetails, useFreshReplies } from "@/components/guests/reply-details";
import { Button, buttonClass } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { StatusBadge } from "@/components/ui/page";
import { privateUrl } from "@/lib/address";
import { ANSWER_LABELS, ANSWER_TONES, answerOf, countMeals, replySummary, type AnswerState, type GuestView } from "@/lib/guests";
import { whatsappLink } from "@/lib/whatsapp";

const PAGE = 40;

export function Replies({ eventId, guests, eventName, address }: { eventId: string; guests: GuestView[]; eventName: string; address?: string }) {
  useFreshReplies();
  const totals = replySummary(guests, eventId);
  const [show, setShow] = useState<AnswerState | "all">("all");
  const [open, setOpen] = useState<GuestView | null>(null);
  const [shown, setShown] = useState(PAGE);
  const origin = useOrigin();
  const rows = guests.map((guest) => ({ guest, invite: guest.invites.find((item) => item.eventId === eventId)! })).filter(({ invite }) => show === "all" || answerOf(invite) === show);
  const meals = countMeals(guests.flatMap((guest) => guest.invites.filter((item) => item.eventId === eventId && item.answer === "accept").flatMap((item) => item.meals)));
  const share = totals.invited ? Math.round((totals.replied / totals.invited) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-6">
      <section aria-label="Totals" className="border border-line bg-paper p-5">
        <p><strong className="font-display text-4xl font-normal text-violet">{totals.coming}</strong> people are coming</p>
        <progress value={totals.replied} max={Math.max(1, totals.invited)} aria-label="Guests who replied" className="mt-3 h-2 w-full appearance-none overflow-hidden [&::-moz-progress-bar]:bg-violet [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-violet" />
        <p className="mt-1 text-ink-soft">{totals.replied} of {totals.invited} invitations answered ({share}%). You invited up to {totals.seats} people.</p>
        {meals.length > 0 && <dl aria-label="Meals" className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-line pt-3">{[...meals, { meal: "Not chosen", count: totals.coming - meals.reduce((sum, { count }) => sum + count, 0) }].filter(({ count }) => count > 0).map(({ meal, count }) => <div key={meal} className="flex gap-2"><dt>{meal}</dt><dd className="font-semibold">{count}</dd></div>)}</dl>}
      </section>
      <ChipGroup<AnswerState | "all"> label="Show" value={show} onChange={(value) => { setShow(value); setShown(PAGE); }} options={[{ value: "all", label: `All ${totals.invited}` }, ...(["accept", "maybe", "decline", "waiting"] as const).map((value) => ({ value, label: `${ANSWER_LABELS[value]} ${totals[value]}` }))]} />
      <ul className="divide-y divide-line border-y border-line">
        {rows.slice(0, shown).map(({ guest, invite }) => {
          const answer = answerOf(invite);
          return (
            <li key={guest.id} className="grid grid-cols-1 gap-2 py-4 md:grid-cols-[1fr_auto] md:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-xl wrap-anywhere">{guest.name}</h2><StatusBadge tone={ANSWER_TONES[answer]}>{ANSWER_LABELS[answer]}</StatusBadge></div>
                <ReplyDetails invite={invite} seats={guest.seats} />
              </div>
              <div className="flex flex-wrap gap-2">
                {answer === "waiting" && guest.path && <a href={origin ? whatsappLink(`Dear ${guest.name},\nA kind reminder about ${eventName}. Please tell us if you can come:\n${privateUrl(origin, address, guest.path)}`, guest.phone) : undefined} target="_blank" rel="noopener noreferrer" aria-label={`Remind ${guest.name} on WhatsApp`} className={buttonClass("secondary")}>Remind</a>}
                <Button variant="secondary" aria-label={`Record a reply for ${guest.name}`} onClick={() => setOpen(guest)}>{invite.answer ? "Change reply" : "Record a reply"}</Button>
              </div>
            </li>
          );
        })}
        {rows.length === 0 && <li className="py-4">Nobody here yet.</li>}
      </ul>
      {rows.length > shown && <Button variant="secondary" onClick={() => setShown(shown + PAGE)}>Show more</Button>}
      {open && <ReplySheet eventId={eventId} guest={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
