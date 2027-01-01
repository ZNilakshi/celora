import type { ReplyAnswer } from "@/lib/invitation";

export const SIDE_LABELS = { bride: "Bride's side", groom: "Groom's side", both: "Both sides" } as const;
export type Side = keyof typeof SIDE_LABELS;
export const SIDES = Object.keys(SIDE_LABELS) as Side[];
export const GUEST_CATEGORIES = ["Family", "Relatives", "Friends", "Work", "Neighbours", "Other"] as const;
export type GuestCategory = (typeof GUEST_CATEGORIES)[number];
export const MAX_SEATS = 20;
export const MAX_GUESTS = 1500;
/** Guests sent to the server in one request. */
export const BATCH = 200;

export type AnswerState = ReplyAnswer | "waiting";
export const ANSWER_LABELS: Record<AnswerState, string> = { accept: "Accepted", maybe: "Maybe", decline: "Declined", waiting: "No reply yet" };
export const ANSWER_TONES = { accept: "good", maybe: "wait", decline: "bad", waiting: "plain" } as const;

export type InviteView = {
  eventId: string;
  answer?: ReplyAnswer;
  /** How many people are coming. */
  attending: number;
  attendees: string[];
  /** One for each person coming. Empty when not chosen. */
  meals: string[];
  /** What this event offers. */
  mealOptions: string[];
  message: string;
  repliedAt?: string;
  repliedBy?: "guest" | "host";
  tableId?: string;
  /** The chair of each person at that table, from 1. */
  chairs?: number[];
};
export type GuestView = {
  id: string;
  name: string;
  phone: string;
  seats: number;
  side: Side;
  category: GuestCategory;
  note: string;
  sent: boolean;
  /** The private link's path. Left out while it is locked or switched off. */
  path?: string;
  revoked: boolean;
  invites: InviteView[];
};

export const answerOf = (invite: Pick<InviteView, "answer">): AnswerState => invite.answer ?? "waiting";
/** Seats to keep for a guest: the number coming once they reply, all their seats until then. */
export const partySize = (invite: Pick<InviteView, "answer" | "attending">, seats: number) =>
  invite.answer === "decline" ? 0 : invite.answer ? invite.attending : seats;

export function replySummary(guests: Pick<GuestView, "seats" | "invites">[], eventId: string) {
  const totals = { invited: 0, seats: 0, replied: 0, coming: 0, accept: 0, maybe: 0, decline: 0, waiting: 0 };
  for (const guest of guests) {
    const invite = guest.invites.find((item) => item.eventId === eventId);
    if (!invite) continue;
    totals.invited += 1;
    totals.seats += guest.seats;
    totals[answerOf(invite)] += 1;
    if (invite.answer) totals.replied += 1;
    if (invite.answer === "accept") totals.coming += invite.attending;
  }
  return totals;
}

/** How many of each meal, for the kitchen. */
export function countMeals(meals: string[]) {
  const counts = new Map<string, number>();
  for (const meal of meals) if (meal) counts.set(meal, (counts.get(meal) ?? 0) + 1);
  return [...counts].map(([meal, count]) => ({ meal, count }));
}
export const mealText = (meals: string[]) => countMeals(meals).map(({ meal, count }) => `${count} ${meal}`).join(", ");

/** 0771234567, 771234567 (Excel drops the zero) and +94 77 123 4567 all become 94771234567. */
export const cleanPhone = (value: string) => value.replace(/[\s().+-]/g, "").replace(/^0(?=\d{9}$)/, "94").replace(/^(?=7\d{8}$)/, "94");
export const isPhone = (digits: string) => /^\d{10,15}$/.test(digits);
/** For spotting the same person twice. */
export const sameName = (name: string) => name.normalize("NFC").toLowerCase().replace(/[\s.,&]+/g, " ").trim();

export function fillMessage(template: string, values: { name: string; couple: string; link: string }) {
  return template.replace(/\{(name|couple|link)\}/g, (_, key: keyof typeof values) => values[key]);
}
