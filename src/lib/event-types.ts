import type { EventType } from "@/lib/invitation";
import type { TemplateCategory } from "@/lib/templates";

type NameField = { label: string; /** Shown when it is empty. Left out when the field is optional. */ missing?: string };
type EventKind = {
  label: string;
  /** Which designs and plans it uses. */
  group: TemplateCategory;
  /** First question when creating the invitation. */
  question: string;
  first: NameField;
  /** A second name, shown as "Ama & Ravi". */
  second?: NameField;
  /** One more fact that only this kind of event has. */
  detail?: NameField & { max: number; digits?: true; hint?: string };
  startTime: string;
  invitationLine: string;
  message: string;
  /** The last words of the invitation. */
  thanks: string;
  guestMessage: string;
  /** Used in the link, as in "amaya-birthday". */
  linkWord: string;
};

const REPLY_HERE = "Please open your invitation and reply here:\n{link}";
const couple = {
  group: "wedding", question: "Whose day is it?", startTime: "09:00", invitationLine: "Together with their families",
  first: { label: "First name", missing: "Enter the first name" }, second: { label: "Partner's first name", missing: "Enter the second name" },
  guestMessage: `Dear {name},\n{couple} would love to have you with them. ${REPLY_HERE}`,
} as const;

/** Everything that differs between kinds of events. */
export const EVENT_KINDS: Record<EventType, EventKind> = {
  wedding: { ...couple, label: "Wedding", message: "We would love to have you with us as we begin our life together.", thanks: "Thank you for being part of our story. We cannot wait to celebrate with you.", linkWord: "wedding" },
  homecoming: { ...couple, label: "Homecoming", message: "Please join us for our homecoming celebration.", thanks: "Thank you for being part of our story. We cannot wait to celebrate with you.", linkWord: "homecoming" },
  birthday: {
    label: "Birthday", group: "birthday", question: "Whose birthday is it?", startTime: "16:00", linkWord: "birthday",
    first: { label: "Name", missing: "Enter the name" },
    detail: { label: "Turning (optional)", max: 3, digits: true, hint: "The age, such as 7 or 50. It becomes part of the design." },
    invitationLine: "You are invited to the birthday of", message: "Come and celebrate with us.", thanks: "Thank you for making this day special.",
    guestMessage: `Dear {name},\nYou are invited to {couple}'s birthday. ${REPLY_HERE}`,
  },
  corporate: {
    label: "Corporate event", group: "corporate", question: "What is the event?", startTime: "18:30", linkWord: "event",
    first: { label: "Event name", missing: "Enter the name of the event" },
    detail: { label: "Company name", missing: "Enter the company name", max: 60 },
    invitationLine: "You are invited to our", message: "We look forward to welcoming you.", thanks: "Thank you. We look forward to seeing you there.",
    guestMessage: `Dear {name},\nYou are invited to {couple}. ${REPLY_HERE}`,
  },
  "baby-shower": {
    label: "Baby shower", group: "baby-shower", question: "Who is the baby shower for?", startTime: "15:00", linkWord: "baby-shower",
    first: { label: "Parent's name", missing: "Enter the name" }, second: { label: "Other parent's name (optional)" },
    invitationLine: "Join us for a baby shower for", message: "Help us welcome the little one.", thanks: "Thank you for your love and good wishes.",
    guestMessage: `Dear {name},\nYou are invited to a baby shower for {couple}. ${REPLY_HERE}`,
  },
};
export const EVENT_TYPES = Object.keys(EVENT_KINDS) as EventType[];

export type CoupleEvent = "wedding" | "homecoming";
/** Two sides, nekath times and the planner are only for these. */
export const isCoupleEvent = (type: EventType): type is CoupleEvent => type === "wedding" || type === "homecoming";
