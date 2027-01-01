"use client";

import { useState, type FormEvent } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { GUEST_CATEGORIES, MAX_SEATS, SIDE_LABELS, SIDES, type GuestView } from "@/lib/guests";
import { isCoupleEvent } from "@/lib/event-types";
import type { EventType, ReplyAnswer } from "@/lib/invitation";

export type AreaEvent = { id: string; label: string; type: EventType };
/** Only couples have a bride's side and a groom's side. */
export const haveSides = (events: AreaEvent[]) => events.some((event) => isCoupleEvent(event.type));
export const CATEGORY_OPTIONS = GUEST_CATEGORIES.map((item) => [item, item] as const);
export const SIDE_OPTIONS = SIDES.map((side) => [side, SIDE_LABELS[side]] as const);

const inviteOf = (guest: GuestView, eventId: string) => guest.invites.find((invite) => invite.eventId === eventId);

/** Tick boxes for the wedding and the homecoming. Hidden when there is only one event. */
export function EventChecks({ events, value, onChange }: { events: AreaEvent[]; value: string[]; onChange: (value: string[]) => void }) {
  if (events.length < 2) return null;
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">Invited to</legend>
      <div className="flex flex-wrap gap-x-6">
        {events.map((event) => (
          <label key={event.id} className="flex min-h-11 items-center gap-2">
            <input type="checkbox" checked={value.includes(event.id)} onChange={(e) => onChange(e.target.checked ? [...value, event.id] : value.filter((id) => id !== event.id))} className="size-5 accent-violet" />
            {event.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function EditGuestSheet({ eventId, events, guest, onClose }: { eventId: string; events: AreaEvent[]; guest: GuestView; onClose: () => void }) {
  const [eventIds, setEventIds] = useState(guest.invites.map((invite) => invite.eventId));
  const { busy, error, save } = useSave();
  const url = `/api/events/${eventId}/guests/${guest.id}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    save(() => callApi(url, "PUT", { ...values, seats: Number(values.seats), eventIds }), onClose);
  }
  return (
    <BottomSheet open onClose={onClose} title={guest.name}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        <TextField label="Name" name="name" defaultValue={guest.name} maxLength={80} autoComplete="off" />
        <TextField label="Phone (for WhatsApp)" name="phone" type="tel" defaultValue={guest.phone && `+${guest.phone}`} autoComplete="off" />
        <div className="grid grid-cols-2 gap-4">
          <TextField label="Seats" name="seats" type="number" inputMode="numeric" min={1} max={MAX_SEATS} defaultValue={guest.seats} />
          {haveSides(events) ? <SelectField label="Side" name="side" defaultValue={guest.side} options={SIDE_OPTIONS} /> : <input type="hidden" name="side" value={guest.side} />}
        </div>
        <SelectField label="Category" name="category" defaultValue={guest.category} options={CATEGORY_OPTIONS} />
        <EventChecks events={events} value={eventIds} onChange={setEventIds} />
        <TextField label="Note, seen only by you" name="note" defaultValue={guest.note} maxLength={200} autoComplete="off" />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save guest"}</Button>
        <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3">
          {guest.revoked
            ? <Button variant="secondary" disabled={busy} onClick={() => save(() => callApi(url, "POST", { action: "newLink" }), onClose)}>Make a new link</Button>
            : guest.path && <Button variant="secondary" disabled={busy} onClick={() => {
                if (window.confirm(`Switch off the link for ${guest.name}? It stops working at once.`)) save(() => callApi(url, "POST", { action: "revoke" }), onClose);
              }}>Switch off the link</Button>}
          <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => {
            if (window.confirm(`Remove ${guest.name} from your guests? Their reply and table are removed too.`)) save(() => callApi(url, "DELETE"), onClose);
          }}>Remove guest</Button>
        </div>
      </form>
    </BottomSheet>
  );
}

const ANSWERS = [{ value: "accept", label: "Coming" }, { value: "maybe", label: "Maybe" }, { value: "decline", label: "Not coming" }] as const;

/** For guests who answer by phone or in person. */
export function ReplySheet({ eventId, guest, onClose }: { eventId: string; guest: GuestView; onClose: () => void }) {
  const invite = inviteOf(guest, eventId);
  const [attending, setAttending] = useState(invite?.attending || guest.seats);
  const [answer, setAnswer] = useState<ReplyAnswer>(invite?.answer ?? "accept");
  const { busy, error, save } = useSave();
  const url = `/api/events/${eventId}/guests/${guest.id}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const reply = { eventId, answer, attending: answer === "decline" ? 0 : Number(form.get("attending")), attendees: String(form.get("attendees") ?? "").split(",").map((name) => name.trim()).filter(Boolean).slice(0, MAX_SEATS), ...(invite?.mealOptions.length && { meals: answer === "decline" ? [] : form.getAll("meal").map(String) }), message: String(form.get("message") ?? "") };
    save(() => callApi(url, "POST", { action: "reply", reply }), onClose);
  }
  return (
    <BottomSheet open onClose={onClose} title={`Reply from ${guest.name}`}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        <ChipGroup label="Answer" options={ANSWERS} value={answer} onChange={setAnswer} />
        {answer !== "decline" && <>
          <SelectField label="How many are coming?" name="attending" value={String(attending)} onChange={(event) => setAttending(Number(event.target.value))} options={Array.from({ length: guest.seats }, (_, i) => [String(i + 1), String(i + 1)] as const)} />
          <TextField label="Names (optional)" name="attendees" hint="Put a comma between names" defaultValue={invite?.attendees.join(", ")} autoComplete="off" />
          {invite && invite.mealOptions.length > 0 && Array.from({ length: attending }, (_, i) => <SelectField key={i} label={`Meal for person ${i + 1}`} name="meal" defaultValue={invite.meals[i] ?? ""} options={[["", "Not chosen"], ...invite.mealOptions.map((meal) => [meal, meal] as const)]} />)}
        </>}
        <TextArea label="Message or note (optional)" name="message" maxLength={500} defaultValue={invite?.message} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save reply"}</Button>
        {invite?.answer && <Button variant="quiet" disabled={busy} onClick={() => save(() => callApi(url, "POST", { action: "clearReply", eventId }), onClose)}>Clear this reply</Button>}
      </form>
    </BottomSheet>
  );
}
