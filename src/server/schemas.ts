import { CLOTH_IDS } from "@/lib/clothes";
import "server-only";
import { z } from "zod";
import { allTemplates } from "@/server/all-templates";
import { isDate, isTime, type Draft } from "@/lib/draft";
import { EVENT_KINDS, EVENT_TYPES } from "@/lib/event-types";
import { ALBUM_PACKAGES, hasCustomDesign } from "@/config/plans";
import { ALBUM_SLUGS, ALBUM_STAGES } from "@/lib/albums";
import { toLinkName } from "@/lib/address";
import { cleanPhone, GUEST_CATEGORIES, isPhone, MAX_GUESTS, MAX_SEATS, BATCH, SIDES } from "@/lib/guests";
import { MAX_GALLERY, MELODY } from "@/lib/invitation-files";
import { HALL_KEYS } from "@/lib/halls";
import { AREA_SIZE, FLOOR, MAX_AREAS, MAX_CHAIRS, MAX_TABLES, SHAPES } from "@/lib/seating";
import { letteringIds } from "@/lib/lettering";
import { COST_CATEGORIES, SERVICES } from "@/lib/planner";
import { notFoundError } from "@/server/errors";

const text = (max: number) => z.string().max(max, `Use ${max} characters or fewer`);
const needed = (max: number, message: string) => z.string().trim().min(1, message).max(max, `Use ${max} characters or fewer`);
const fileId = z.string().regex(/^[a-f\d]{24}$/);
const date = z.string().refine(isDate, "Choose a date");
const time = z.string().refine(isTime, "Choose a time");

const colour = z.string().regex(/^#[a-f\d]{6}$/i, "Choose a colour");

export const draftSchema: z.ZodType<Draft> = z.object({
  templateId: z.string().refine((value) => allTemplates.some((t) => t.id === value), "Choose a design"),
  eventType: z.enum(EVENT_TYPES),
  language: z.enum(["en", "si", "ta"]),
  names: z.tuple([text(40), text(40)]),
  detail: text(60).optional(),
  invitationLine: text(80),
  message: text(300),
  date,
  time,
  venueName: text(80),
  venueAddress: text(120),
  // Unfinished items are kept in the draft and left out of the invitation.
  programme: z.array(z.object({ time: z.union([time, z.literal("")]), title: text(80), nekath: z.boolean().optional() })).max(20),
  dressCode: text(100),
  replyBy: date,
  cover: fileId.optional(),
  gallery: z.array(z.object({ id: fileId, kind: z.enum(["image", "video"]) })).max(MAX_GALLERY, `Add up to ${MAX_GALLERY} photos and videos`).optional(),
  story: text(1500).optional(),
  dressColours: z.array(colour).max(5).optional(),
  clothes: z.array(z.enum(CLOTH_IDS)).max(CLOTH_IDS.length).optional(),
  lettering: z.object({ en: z.enum(letteringIds("en")).optional(), si: z.enum(letteringIds("si")).optional(), ta: z.enum(letteringIds("ta")).optional() }).optional(),
  music: z.union([z.literal(MELODY), fileId]).optional(),
  meals: z.array(text(40)).max(6, "Add up to 6 meals").optional(),
  contacts: z.array(z.object({ name: text(40), phone: text(20) })).max(2).optional(),
  thanks: text(300).optional(),
}).superRefine((draft, context) => {
  const { group, detail } = EVENT_KINDS[draft.eventType];
  if (allTemplates.find((t) => t.id === draft.templateId)?.category !== group) context.addIssue({ code: "custom", path: ["templateId"], message: "Choose a design for this kind of event" });
  if (detail?.digits && draft.detail && !/^\d{1,3}$/.test(draft.detail)) context.addIssue({ code: "custom", path: ["detail"], message: "Enter the age in numbers" });
});

const email = z.string().trim().toLowerCase().max(200).pipe(z.email("Enter a valid email"));
const password = z.string().min(8, "Use at least 8 characters").refine((value) => Buffer.byteLength(value) <= 72, "Use a shorter password");
/** Saved as digits with the country code: 0771234567 becomes 94771234567. */
const phone = z.string().max(40).transform(cleanPhone).refine(isPhone, "Enter a phone number, such as 077 123 4567");
const optionalPhone = z.string().max(40).transform(cleanPhone).refine((value) => !value || isPhone(value), "Enter the full phone number, or leave it empty");

export const signUpSchema = z.object({ name: needed(80, "Enter your name"), email, phone, password });
export const signInSchema = z.object({ email, password: z.string().min(1, "Enter your password").max(200) });
export const forgotSchema = z.object({ email });
export const resetSchema = z.object({ token: z.string().min(20).max(100), password });
export const createEventSchema = z.object({ draft: draftSchema, planId: z.string().max(60).optional() });
export const planSchema = z.object({ planId: z.string().max(60) });
export const secondSchema = z.union([
  z.object({ existingId: z.string().regex(/^[a-f\d]{24}$/) }),
  z.object({ date, time, venueName: needed(80, "Enter the venue"), venueAddress: text(120).default("") }),
]);
export const orderSchema = z.object({
  planId: z.string().max(60),
  guestGallery: z.enum(["true", "false"]).transform((value) => value === "true"),
  /** What the customer saw, so a price change is never charged silently. */
  expectedAmount: z.coerce.number().int(),
  reference: z.string().trim().max(80).default(""),
});
export const reviewSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({ decision: z.literal("reject"), reason: needed(300, "Tell the customer why") }),
]);
export const bankSchema = z.object({
  bankName: needed(80, "Enter the bank"),
  branch: needed(80, "Enter the branch"),
  accountName: needed(120, "Enter the account name"),
  accountNumber: z.string().trim().regex(/^[\d -]{5,30}$/, "Enter the account number, digits only"),
});
export const idSchema = z.string().regex(/^[a-f\d]{24}$/);

const objectId = idSchema;
const seats = z.number().int().min(1, "Enter at least 1 seat").max(MAX_SEATS, `Use ${MAX_SEATS} seats or fewer`);
export const guestSchema = z.object({
  name: needed(80, "Enter the guest's name"),
  phone: optionalPhone.default(""),
  seats,
  side: z.enum(SIDES),
  category: z.enum(GUEST_CATEGORIES),
  note: z.string().trim().max(200).default(""),
  eventIds: z.array(objectId).min(1, "Choose at least one event").max(2),
});
export const addGuestsSchema = z.object({ guests: z.array(guestSchema).min(1, "Add at least one guest").max(BATCH), allowDuplicates: z.boolean().default(false) });
export const replySchema = z.object({
  answer: z.enum(["accept", "maybe", "decline"]),
  attending: z.number().int().min(0).max(MAX_SEATS),
  attendees: z.array(z.string().trim().max(80)).max(MAX_SEATS).default([]).transform((names) => names.filter(Boolean)),
  /** Left out by a form that does not ask. */
  meals: z.array(z.string().max(40)).max(MAX_SEATS).optional(),
  message: z.string().trim().max(500).default(""),
});
export const guestReplySchema = replySchema.extend({ eventId: objectId });
export const guestActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("sent"), sent: z.boolean() }),
  z.object({ action: z.literal("revoke") }),
  z.object({ action: z.literal("newLink") }),
  z.object({ action: z.literal("renameLink"), name: z.string().max(60).transform(toLinkName).refine((value) => value.length >= 2, "Use at least 2 English letters or numbers") }),
  z.object({ action: z.literal("reply"), reply: guestReplySchema }),
  z.object({ action: z.literal("clearReply"), eventId: objectId }),
]);
export const guestMessageSchema = z.object({ message: z.string().trim().max(600).refine((value) => value.includes("{link}"), "Keep {link} in the message, so guests get their link") });

const tableName = needed(40, "Enter a name for the table");
const tableSeats = z.number().int().min(1, "Enter at least 1 seat").max(MAX_CHAIRS, `Use ${MAX_CHAIRS} seats or fewer`);
const tableGroup = z.string().trim().max(40);
const place = { x: z.number().min(0).max(FLOOR.width), y: z.number().min(0).max(FLOOR.height) };
const table = { name: tableName, group: tableGroup, shape: z.enum(SHAPES), turned: z.boolean(), seats: tableSeats, ...place };
export const addTablesSchema = z.object({
  count: z.number().int().min(1, "Add at least 1 table").max(50, "Add up to 50 tables at a time"), seats: tableSeats,
  shape: table.shape.default("round"), group: tableGroup.default(""), name: z.string().trim().max(40).default(""), turned: table.turned.default(false),
  /** Where it was dropped. */
  x: place.x.optional(), y: place.y.optional(),
});
export const hallSchema = z.object({ design: z.enum(HALL_KEYS), count: z.number().int().min(1, "Use at least 1 table").max(MAX_TABLES, `Use ${MAX_TABLES} tables or fewer`), seats: tableSeats });
export const tableSchema = z.object(table).partial();
const areaSide = z.number().int().min(AREA_SIZE.min, `Use at least ${AREA_SIZE.min}`).max(AREA_SIZE.max, `Use ${AREA_SIZE.max} or less`);
const area = { name: needed(40, "Enter a name for the area"), w: areaSide, h: areaSide };
export const addAreaSchema = z.object({ ...area, x: place.x.optional(), y: place.y.optional() });
export const areaSchema = z.object({ ...area, ...place }).partial();
const chairNumber = z.number().int().min(1).max(MAX_CHAIRS);
export const seatSchema = z.object({ guestId: objectId, tableId: objectId.nullable(), chair: chairNumber.optional(), person: z.number().int().min(0).max(MAX_SEATS).optional() });
export const undoSeatingSchema = z.object({
  tables: z.array(z.object({ id: objectId, ...table })).max(MAX_TABLES), removeTables: z.array(objectId).max(MAX_TABLES),
  areas: z.array(z.object({ id: objectId, ...area, ...place })).max(MAX_AREAS), removeAreas: z.array(objectId).max(MAX_AREAS),
  guests: z.array(z.object({ id: objectId, tableId: objectId.nullable(), chairs: z.array(chairNumber).max(MAX_SEATS) })).max(MAX_GUESTS),
});
export const seatingSchema = z.object({ published: z.boolean() });

const amount = z.number().int("Use whole rupees").min(0, "Amounts cannot be below zero").max(1_000_000_000, "This amount is too large");
const money = amount.default(0);
const category = z.enum(COST_CATEGORIES);
export const plannerSchemas = {
  tasks: z.object({ title: needed(120, "Enter the task"), dueDate: date.optional(), done: z.boolean().default(false) }),
  costs: z.object({ title: needed(80, "Enter what it is for"), category, estimated: money, actual: money, paid: money }),
  vendors: z.object({ name: needed(80, "Enter the vendor's name"), category, contact: z.string().trim().max(80).default(""), phone: optionalPhone.default(""), cost: money, paid: money, notes: z.string().trim().max(500).default(""), role: z.enum(["", ...SERVICES.map((item) => item.key)]).default("") }),
};
export type PlannerKind = keyof typeof plannerSchemas;
export function plannerKind(value: string): PlannerKind {
  if (!Object.hasOwn(plannerSchemas, value)) throw notFoundError();
  return value as PlannerKind;
}
export const drinksSchema = z.object({
  drinkers: z.number().int().min(0).max(5000),
  hours: z.number().min(0).max(24, "Use 24 hours or fewer"),
  perHour: z.number().min(0).max(10, "Use 10 drinks or fewer"),
  kinds: z.array(z.object({ name: needed(60, "Name each drink"), share: z.number().min(0).max(100), servings: z.number().min(1, "A bottle holds at least 1 drink").max(100), price: money })).min(1).max(8)
    .refine((kinds) => Math.abs(kinds.reduce((sum, kind) => sum + kind.share, 0) - 100) < 0.01, "The shares must add up to 100%"),
});
export const plannerSettingsSchema = z.union([
  z.object({ budgetTotal: amount }).strict(),
  z.object({ drinks: drinksSchema, addToBudget: z.boolean() }).strict(),
  z.object({ readyTasks: z.literal(true) }).strict(),
  z.object({ readyBudget: amount.min(10_000, "Enter your total budget, Rs. 10,000 or more") }).strict(),
]);

export const mediaStatusSchema = z.object({ status: z.enum(["approved", "hidden"]) });
export const memberSchema = z.object({ name: needed(80, "Enter their name") });
export const joinSchema = z.object({ token: z.string().min(20).max(100) });
export const SUPPORT_TOPICS = ["My invitation", "Payment", "Guests and replies", "Planning tools", "Something is not working", "Other"] as const;
export const supportSchema = z.object({ topic: z.enum(SUPPORT_TOPICS), text: needed(2000, "Write your message") });
export const designRequestSchema = z.object({
  planId: z.string().refine(hasCustomDesign, "Choose a customized plan"), name: needed(80, "Enter your name"), phone,
  /** One idea, or one for each event on a plan with two designs. */
  idea: text(2000).trim().optional(), wedding: text(2000).trim().optional(), homecoming: text(2000).trim().optional(),
  /** The invitation it is for, when the customer has one. */
  eventId: objectId.optional(),
}).refine((input) => input.idea || input.wedding || input.homecoming, "Write a few words about your idea");
export const albumRequestSchema = z.object({ kind: z.enum(ALBUM_SLUGS, "Choose what it is for"), packageId: z.enum(ALBUM_PACKAGES.map((album) => album.id), "Choose how many photos"), phone, theme: needed(2000, "Tell us a little about your theme") });
export const albumMessageSchema = z.object({ text: needed(2000, "Write your message") });
export const albumUpdateSchema = z.object({
  stage: z.enum(ALBUM_STAGES), text: needed(2000, "Write a message to the customer"),
  websiteUrl: z.string().trim().max(300).refine((value) => !value || (URL.canParse(value) && new URL(value).protocol === "https:"), "Enter the full address, starting with https://").optional(),
  address: z.string().trim().max(100).optional(),
});
export const designReplySchema = z.discriminatedUnion("action", [z.object({ action: z.literal("approve") }), z.object({ action: z.enum(["reply", "changes"]), text: needed(2000, "Write your message") })]);
export const designSettingsSchema = z.object({ templateId: z.string().max(80), dueDate: z.union([date, z.literal("")]) });
export const designUpdateSchema = z.object({ stage: z.enum(["idea", "designing", "review"]), text: needed(2000, "Write a message to the customer") });
export const addressSchema = z.object({ address: z.string().max(100) });
