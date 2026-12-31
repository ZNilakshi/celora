"use client";

import { useEffect, useState } from "react";
import { EditGuestSheet, haveSides, ReplySheet, type AreaEvent } from "@/components/guests/guest-sheets";
import { ReplyDetails, useFreshReplies } from "@/components/guests/reply-details";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextArea, TextField } from "@/components/ui/field";
import { FilterIcon } from "@/components/ui/icons";
import { StatusBadge } from "@/components/ui/page";
import { ErrorText, useSave, useTick } from "@/components/ui/submit";
import { MAX_LINK_NAME, privateUrl, splitLink, toAddress, toLinkName } from "@/lib/address";
import { callApi } from "@/lib/api-client";
import { ANSWER_LABELS, ANSWER_TONES, answerOf, fillMessage, GUEST_CATEGORIES, sameName, SIDE_LABELS, SIDES, type GuestView } from "@/lib/guests";
import { whatsappLink } from "@/lib/whatsapp";

const PAGE = 40;
const ALL = { value: "all", label: "All" } as const;
const REPLY_OPTIONS = [ALL, ...(["waiting", "accept", "maybe", "decline"] as const).map((value) => ({ value, label: ANSWER_LABELS[value] }))];
const SENT_OPTIONS = [ALL, { value: "no", label: "Not sent" }, { value: "yes", label: "Sent" }];
const SIDE_FILTER = [ALL, ...SIDES.map((value) => ({ value, label: SIDE_LABELS[value] }))];
const CATEGORY_FILTER = [ALL, ...GUEST_CATEGORIES.map((value) => ({ value, label: value }))];
const NO_FILTER = { reply: "all", sent: "all", side: "all", category: "all" };

type OpenAs = "edit" | "reply" | "link";
export type MessageParts = { message: string; couple: string; /** The name in the couple's link. */ address?: string };
/** The website's address is known only in the browser. Until then it is empty: do not offer a link to send, because guests could not open it. */
export function useOrigin() {
  const [origin, setOrigin] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- read once after the page has loaded
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

export function GuestList({ eventId, guests, events, parts }: { eventId: string; guests: GuestView[]; events: AreaEvent[]; parts: MessageParts }) {
  useFreshReplies();
  const sides = haveSides(events);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(NO_FILTER);
  const [sheet, setSheet] = useState<"filter" | "message" | null>(null);
  const [open, setOpen] = useState<{ guest: GuestView; as: OpenAs } | null>(null);
  const [shown, setShown] = useState(PAGE);
  const active = Object.values(filter).filter((value) => value !== "all").length;
  const digits = search.replace(/\D/g, "").replace(/^0/, "");
  const found = guests.filter((guest) => {
    const invite = guest.invites.find((item) => item.eventId === eventId)!;
    return (!search.trim() || sameName(guest.name).includes(sameName(search)) || (digits.length > 2 && guest.phone.includes(digits)))
      && (filter.reply === "all" || answerOf(invite) === filter.reply) && (filter.sent === "all" || guest.sent === (filter.sent === "yes"))
      && (filter.side === "all" || guest.side === filter.side) && (filter.category === "all" || guest.category === filter.category);
  });

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_auto]">
        <TextField label="Search by name or phone" type="search" value={search} onChange={(e) => { setSearch(e.target.value); setShown(PAGE); }} />
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setSheet("filter")}><FilterIcon />Filter{active > 0 && ` (${active})`}</Button>
          <Button variant="secondary" onClick={() => setSheet("message")}>WhatsApp message</Button>
          <a href={`/api/events/${eventId}/guests`} download className={buttonClass("secondary")}>Export</a>
        </div>
      </div>
      <p role="status" className="text-ink-soft">{found.length === guests.length ? `${guests.length} ${guests.length === 1 ? "invitation" : "invitations"}` : `${found.length} of ${guests.length} invitations`}</p>
      <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {found.slice(0, shown).map((guest) => <GuestCard key={guest.id} eventId={eventId} guest={guest} sides={sides} parts={parts} onOpen={(as) => setOpen({ guest, as })} />)}
      </ul>
      {found.length === 0 && <p>No guest matches. Try another name, or clear the filter.</p>}
      {found.length > shown && <Button variant="secondary" onClick={() => setShown(shown + PAGE)}>Show more</Button>}

      <BottomSheet open={sheet === "filter"} onClose={() => setSheet(null)} title="Filter guests">
        <div className="grid gap-5">
          {([["Reply", "reply", REPLY_OPTIONS], ["Invitation", "sent", SENT_OPTIONS], ["Side", "side", SIDE_FILTER], ["Category", "category", CATEGORY_FILTER]] as const).filter(([, key]) => sides || key !== "side").map(([label, key, options]) => (
            <div key={key}><p className="mb-2 font-semibold">{label}</p><ChipGroup<string> label={label} options={options} value={filter[key]} onChange={(value) => { setFilter({ ...filter, [key]: value }); setShown(PAGE); }} /></div>
          ))}
          <div className="flex flex-wrap gap-3"><Button onClick={() => setSheet(null)}>Show {found.length} guests</Button><Button variant="quiet" onClick={() => setFilter(NO_FILTER)}>Clear all</Button></div>
        </div>
      </BottomSheet>
      {sheet === "message" && <MessageSheet eventId={eventId} parts={parts} onClose={() => setSheet(null)} />}
      {open?.as === "edit" && <EditGuestSheet eventId={eventId} events={events} guest={open.guest} onClose={() => setOpen(null)} />}
      {open?.as === "link" && open.guest.path && <GuestLinkSheet eventId={eventId} guest={open.guest} path={open.guest.path} address={parts.address} onClose={() => setOpen(null)} />}
      {open?.as === "reply" && <ReplySheet eventId={eventId} guest={open.guest} onClose={() => setOpen(null)} />}
    </div>
  );
}

function GuestCard({ eventId, guest, sides, parts, onOpen }: { sides: boolean; eventId: string; guest: GuestView; parts: MessageParts; onOpen: (as: OpenAs) => void }) {
  const sent = useTick(guest.sent, (value) => callApi(`/api/events/${eventId}/guests/${guest.id}`, "POST", { action: "sent", sent: value }));
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const origin = useOrigin();
  const link = guest.path && privateUrl(origin, parts.address, guest.path);
  const invite = guest.invites.find((item) => item.eventId === eventId)!;
  const answer = answerOf(invite);
  return (
    <li className="grid min-w-0 grid-cols-1 content-start gap-3 border border-line bg-paper p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-xl wrap-anywhere">{guest.name}</h2>
          <p className="text-ink-soft">{guest.seats} {guest.seats === 1 ? "seat" : "seats"}, {guest.category}{sides && `, ${SIDE_LABELS[guest.side].toLowerCase()}`}</p>
          {guest.phone && <p>+{guest.phone}</p>}
        </div>
        <StatusBadge tone={ANSWER_TONES[answer]}>{ANSWER_LABELS[answer]}{answer === "accept" && `, ${invite.attending} coming`}</StatusBadge>
      </div>
      <ReplyDetails invite={invite} seats={guest.seats} />
      {link && <a href={link} target="_blank" rel="noopener" className="flex min-h-11 items-center break-all text-violet underline decoration-indigo underline-offset-4">{link}</a>}
      {guest.revoked && <p className="font-medium text-danger">The link is switched off. Edit the guest to make a new one.</p>}
      <div className="flex flex-wrap gap-2">
        {link && <>
          <a href={origin ? whatsappLink(fillMessage(parts.message, { name: guest.name, couple: parts.couple, link }), guest.phone) : undefined} target="_blank" rel="noopener noreferrer" aria-label={`Send to ${guest.name} on WhatsApp`} onClick={() => { if (!sent.checked) sent.change(true); }} className={buttonClass(sent.checked ? "secondary" : "primary")}>{sent.checked ? "Send again" : "Send on WhatsApp"}</a>
          <Button variant="secondary" aria-label={`Copy the link for ${guest.name}`} onClick={() => navigator.clipboard.writeText(link).then(() => setCopied("yes"), () => setCopied("no"))}>Copy link</Button>
        </>}
        {link && <Button variant="secondary" aria-label={`Edit the link for ${guest.name}`} onClick={() => onOpen("link")}>Edit link</Button>}
        <Button variant="secondary" aria-label={`Edit ${guest.name}`} onClick={() => onOpen("edit")}>Edit guest</Button>
        <Button variant="quiet" aria-label={`Record a reply for ${guest.name}`} onClick={() => onOpen("reply")}>{invite.answer ? "Change reply" : "Record a reply"}</Button>
      </div>
      {guest.path && (
        <label className="flex min-h-11 items-center gap-2">
          <input type="checkbox" checked={sent.checked} onChange={(e) => sent.change(e.target.checked)} className="size-5 accent-violet" />
          {sent.checked ? "Sent" : "Not sent yet"}
        </label>
      )}
      <p role="status" className="wrap-anywhere text-ink-soft empty:hidden">{copied === "yes" && "Link copied"}{copied === "no" && `Copy this link: ${link}`}</p>
      <ErrorText>{sent.error}</ErrorText>
    </li>
  );
}

function MessageSheet({ eventId, parts, onClose }: { eventId: string; parts: MessageParts; onClose: () => void }) {
  const [message, setMessage] = useState(parts.message);
  const { busy, error, save } = useSave();
  return (
    <BottomSheet open onClose={onClose} title="WhatsApp message">
      <div className="grid grid-cols-1 gap-4">
        <TextArea label="Message for every guest" rows={6} maxLength={600} value={message} onChange={(e) => setMessage(e.target.value)} hint={`{name} becomes the guest's name, {couple} becomes “${parts.couple}”, and {link} their private link.`} />
        <div><p className="font-semibold">Example</p><p className="bg-mist p-4 wrap-anywhere whitespace-pre-line">{fillMessage(message, { name: "Mr. and Mrs. Perera", couple: parts.couple, link: "(their private link)" })}</p></div>
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy} onClick={() => save(() => callApi(`/api/events/${eventId}/message`, "PUT", { message }), onClose)}>{busy ? "Saving…" : "Save message"}</Button>
      </div>
    </BottomSheet>
  );
}

function GuestLinkSheet({ eventId, guest, path, address, onClose }: { eventId: string; guest: GuestView; path: string; address?: string; onClose: () => void }) {
  const [current, ending] = splitLink(path);
  const [value, setValue] = useState(current);
  const { busy, error, save } = useSave();
  const name = toLinkName(value);
  return (
    <BottomSheet open onClose={onClose} title="Edit guest link">
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => { event.preventDefault(); save(() => callApi(`/api/events/${eventId}/guests/${guest.id}`, "POST", { action: "renameLink", name }), onClose); }}>
        <TextField label={`Name in the link for ${guest.name}`} value={value} maxLength={MAX_LINK_NAME} autoComplete="off" autoCapitalize="none" spellCheck={false} hint="Small letters, numbers and dashes" onChange={(event) => setValue(toAddress(event.target.value))} />
        <p className="bg-mist p-3 font-semibold break-all">{privateUrl(window.location.origin, address, `/i/${name || "…"}-${ending}`)}</p>
        <p className="text-ink-soft">The ending stays, so nobody can guess this link and reply as your guest. A link you already sent keeps working.</p>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy || name.length < 2 || name === current}>{busy ? "Saving…" : "Save link"}</Button>
      </form>
    </BottomSheet>
  );
}
