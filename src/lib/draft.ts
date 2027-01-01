import type { Cloth } from "@/lib/clothes";
import { themeVariables, type ColourTheme } from "@/lib/colour-theme";
import { EVENT_KINDS, isCoupleEvent, type CoupleEvent } from "@/lib/event-types";
import { cleanPhone, isPhone } from "@/lib/guests";
import { fileUrl, MELODY, MELODY_SRC, type DraftFile } from "@/lib/invitation-files";
import type { EventType, InvitationData, Language, ProgrammeItem } from "@/lib/invitation";

/** Everything the host can edit. The server checks it with draftSchema. */
export type Draft = {
  templateId: string;
  eventType: EventType;
  language: Language;
  /** The second one is empty when the event has one name. */
  names: [string, string];
  /** The age on a birthday, or the company on a corporate event. */
  detail?: string;
  invitationLine: string;
  message: string;
  /** "YYYY-MM-DD" */
  date: string;
  /** "HH:MM" */
  time: string;
  venueName: string;
  venueAddress: string;
  programme: ProgrammeItem[];
  dressCode: string;
  replyBy: string;
  // Older invitations do not have these. Parts that are empty stay out of the invitation.
  /** The id of a saved photo. */
  cover?: string;
  gallery?: DraftFile[];
  story?: string;
  dressColours?: string[];
  clothes?: Cloth[];
  /** Without it the design has its own colours. */
  theme?: ColourTheme;
  /** MELODY, or the id of the host's own song. */
  music?: string;
  meals?: string[];
  contacts?: { name: string; phone: string }[];
  thanks?: string;
};

export type DraftStart = Pick<Draft, "templateId" | "eventType" | "names" | "date" | "time" | "venueName" | "venueAddress" | "detail">;

export const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
export const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);

/** Three weeks before the event, which the host can change. */
export function defaultReplyBy(date: string) {
  return new Date(Date.parse(date) - 21 * 86_400_000).toISOString().slice(0, 10);
}

export function createDraft(start: DraftStart): Draft {
  return {
    ...start,
    language: "en",
    invitationLine: EVENT_KINDS[start.eventType].invitationLine,
    message: EVENT_KINDS[start.eventType].message,
    programme: [{ time: start.time, title: "Guests arrive" }],
    dressCode: "",
    thanks: EVENT_KINDS[start.eventType].thanks,
    replyBy: defaultReplyBy(start.date),
  };
}

export const coupleNames = (draft: Pick<Draft, "names">) => draft.names.map((name) => name.trim()).filter(Boolean).join(" & ") || "Your invitation";
export const eventLabel = (draft: Pick<Draft, "eventType">) => EVENT_KINDS[draft.eventType].label;
/** The event that shares one payment with this one. Null for events that stand alone. */
export const otherType = (type: EventType): CoupleEvent | null => (!isCoupleEvent(type) ? null : type === "wedding" ? "homecoming" : "wedding");
/** For a sentence: "our wedding", "Amaya's birthday". */
export function occasion(draft: Pick<Draft, "eventType" | "names">) {
  if (isCoupleEvent(draft.eventType)) return `our ${draft.eventType}`;
  const names = coupleNames(draft);
  return draft.eventType === "birthday" ? `${names}'s birthday` : draft.eventType === "corporate" ? names : `the baby shower for ${names}`;
}
export const startsAt = (draft: Pick<Draft, "date" | "time">) => `${draft.date}T${draft.time}:00+05:30`;

/** Without empty lines, and each one once. */
export const cleanList = (list: string[] | undefined) => [...new Set((list ?? []).map((item) => item.trim()).filter(Boolean))];

const GENERAL_GUEST: Record<Language, string> = { en: "Our dear guest", si: "අපගේ හිතවත් අමුත්තා", ta: "எங்கள் அன்பு விருந்தினர்" };

export function draftToInvitation(draft: Draft): InvitationData {
  const names = draft.names.map((name) => name.trim()).filter(Boolean);
  const venue = draft.venueName.trim();
  const address = draft.venueAddress.trim();
  return {
    eventType: draft.eventType,
    language: draft.language,
    names: names.length ? names : [EVENT_KINDS[draft.eventType].second?.missing ? "Your names" : "Your event"],
    detail: draft.detail?.trim() || undefined,
    invitationLine: draft.invitationLine,
    message: draft.message,
    startsAt: startsAt(draft),
    venue: { name: venue || "Your venue", address, mapQuery: [venue, address, "Sri Lanka"].filter(Boolean).join(", ") },
    programme: draft.programme.filter((item) => item.title.trim() && isTime(item.time)).sort((a, b) => a.time.localeCompare(b.time)),
    dressCode: draft.dressCode.trim() || undefined,
    replyBy: draft.replyBy,
    guest: { name: GENERAL_GUEST[draft.language], seats: 2, meals: cleanList(draft.meals) },
    music: draft.music ? { src: draft.music === MELODY ? MELODY_SRC : fileUrl(draft.music), title: "" } : undefined,
    cover: draft.cover && fileUrl(draft.cover),
    gallery: draft.gallery?.map(({ id, kind }) => ({ src: fileUrl(id), kind })),
    story: draft.story?.trim() || undefined,
    dressColours: draft.dressColours,
    clothes: draft.clothes,
    colours: draft.theme && themeVariables(draft.templateId, draft.theme),
    contacts: draft.contacts?.map(({ name, phone }) => ({ name: name.trim(), phone: phone.trim() })).filter(({ phone }) => isPhone(cleanPhone(phone))),
    thanks: draft.thanks?.trim() || undefined,
  };
}
