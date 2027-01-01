import type { Lettering } from "@/lib/lettering";
import type { Cloth } from "@/lib/clothes";

export type EventType = "wedding" | "homecoming" | "birthday" | "corporate" | "baby-shower";
export type Language = "en" | "si" | "ta";
export type ReplyAnswer = "accept" | "maybe" | "decline";

export type GuestReply = { answer: ReplyAnswer; attending: number; /** Names of the people coming. */ attendees: string[]; /** One for each person. */ meals?: string[]; message: string };

export type ProgrammeItem = {
  /** Local time, 24 hour, "09:42". */
  time: string;
  title: string;
  /** Marks an auspicious (nekath) time. */
  nekath?: boolean;
};

/** Everything a template shows. Templates get this as props and hold no data themselves. */
export type InvitationData = {
  eventType: EventType;
  language: Language;
  /** Event names, main names first, for example ["Nethmi", "Kavindu"]. */
  names: string[];
  /** The age on a birthday, or the company on a corporate event. */
  detail?: string;
  /** Line above the names, such as the parents' invitation. */
  invitationLine: string;
  message: string;
  /** Start in ISO format with the Sri Lankan offset. */
  startsAt: string;
  venue: { name: string; address: string; mapQuery: string };
  programme: ProgrammeItem[];
  dressCode?: string;
  /** Last day to reply, "YYYY-MM-DD". */
  replyBy: string;
  music?: { src: string; title: string };
  /** A photo of the couple or the person. */
  cover?: string;
  gallery?: { src: string; kind: "image" | "video" }[];
  story?: string;
  /** Colours to wear, such as "#dcead6". */
  dressColours?: string[];
  /** Clothes to wear, shown on hangers. */
  clothes?: Cloth[];
  /** What the host chose instead of the lettering of the design. */
  lettering?: Lettering;
  contacts?: { name: string; phone: string }[];
  /** The last words of the invitation. */
  thanks?: string;
  guest: {
    name: string;
    seats: number;
    /** What they can choose to eat. */
    meals?: string[];
    /** What they answered before. */
    reply?: GuestReply;
    /** Where the reply is saved. Without it the form is a sample and sends nothing. */
    replyTo?: { path: string; eventId: string };
  };
};

const LOCALES: Record<Language, string> = { en: "en-GB", si: "si-LK", ta: "ta-LK" };
export const TIME_ZONE = "Asia/Colombo";

export function formatDate(iso: string, language: Language, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat(LOCALES[language], { timeZone: TIME_ZONE, ...options }).format(new Date(iso));
}

const HALF_DAY: Record<Language, [string, string]> = { en: ["am", "pm"], si: ["පෙ.ව.", "ප.ව."], ta: ["மு.ப.", "பி.ப."] };

/** "09:42" becomes "9.42 am", the way times are written on Sri Lankan invitations. */
export function formatTime(time: string, language: Language = "en") {
  const [hours, minutes] = time.split(":").map(Number);
  const clock = `${hours % 12 || 12}.${String(minutes).padStart(2, "0")}`;
  const half = HALF_DAY[language][hours < 12 ? 0 : 1];
  return language === "en" ? `${clock} ${half}` : `${half} ${clock}`;
}

export function timeLeft(startsAt: string, now: number) {
  const seconds = Math.floor((new Date(startsAt).getTime() - now) / 1000);
  if (seconds <= 0) return null;
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor((seconds % 86_400) / 3_600),
    minutes: Math.floor((seconds % 3_600) / 60),
    seconds: seconds % 60,
  };
}
