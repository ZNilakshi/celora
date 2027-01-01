import "server-only";
import { isDeepStrictEqual } from "node:util";
import { coversBoth, hasCustomDesign, PLANS } from "@/config/plans";
import { isCustomDesign } from "@/lib/design";
import { allTemplates } from "@/server/all-templates";
import type { z } from "zod";
import { createDraft, eventLabel, coupleNames, otherType, type Draft } from "@/lib/draft";
import { currentPlan, planOptions } from "@/lib/pricing";
import { EVENT_KINDS } from "@/lib/event-types";
import { AppError, notFoundError } from "@/server/errors";
import { Cost, Design, DesignPicture, Event, FloorArea, Guest, InvitationFile, Order, Table, Task, Vendor, type EventDoc, type UserDoc } from "@/server/models";
import { randomSuffix } from "@/server/random";
import { idSchema, type secondSchema } from "@/server/schemas";
import { dropFile } from "@/server/services/gallery";
import { checkFiles } from "@/server/services/invitation-files";

const MAX_EVENTS = 20;

/** Plain data for pages. Never includes the owner's id. */
export function eventView(event: EventDoc) {
  const { group } = EVENT_KINDS[event.draft.eventType];
  const ready = allTemplates.find((t) => t.id === (isCustomDesign(event.draft.templateId) ? event.earlierTemplateId : event.draft.templateId));
  return {
    id: event.id as string,
    draft: event.draft,
    status: event.status,
    planId: event.planId,
    /** What the plan card shows. */
    plan: currentPlan(group, event),
    planOptions: planOptions(group, event.planId),
    planName: PLANS.find((p) => p.id === event.planId)?.name,
    templateName: allTemplates.find((t) => t.id === event.draft.templateId)?.name ?? "",
    thumbnail: allTemplates.find((t) => t.id === event.draft.templateId)?.thumbnail ?? "",
    usesOwnDesign: isCustomDesign(event.draft.templateId),
    /** The gallery design, kept when their own design takes its place. */
    readyDesign: ready && { name: ready.name, thumbnail: ready.thumbnail },
    guestGallery: event.guestGallery,
    paidAmount: event.paidAmount,
    mainId: event.coveredBy?.toString(),
    slug: event.status === "published" ? event.slug : undefined,
    /** The name in the link, also before publishing. */
    address: event.slug,
    canEditLink: event.status === "paid" || event.status === "published",
    hasUnpublishedChanges: event.status === "published" && !isDeepStrictEqual(event.toObject().draft, event.toObject().published),
  };
}
export type EventView = ReturnType<typeof eventView>;

/** Every read and change of an event goes through here, so owners reach only their own. */
export async function ownEvent(user: UserDoc, id: string): Promise<EventDoc> {
  const event = idSchema.safeParse(id).success ? await Event.findOne({ _id: id, ownerId: user._id }) : null;
  if (!event) throw notFoundError();
  return event;
}

export function listEvents(user: UserDoc) {
  return Event.find({ ownerId: user._id }).sort({ createdAt: 1 });
}

export async function createEvent(user: UserDoc, draft: Draft, planId?: string) {
  if (isCustomDesign(draft.templateId)) throw new AppError(400, "Choose a design from our gallery.");
  if ((await Event.countDocuments({ ownerId: user._id })) >= MAX_EVENTS) throw new AppError(400, `You can have up to ${MAX_EVENTS} invitations.`);
  return Event.create({ ownerId: user._id, draft, chosenPlanId: planOptions(EVENT_KINDS[draft.eventType].group).find((plan) => plan.id === planId)?.id });
}

/** The customer's own design, once they approved it. */
export async function ownDesign(event: EventDoc) {
  const approved = await Design.find({ eventId: { $in: [event._id, event.coveredBy ?? event._id] }, stage: "approved" });
  // Its own first, or else the one it shares with the main invitation.
  const design = approved.find((d) => d.eventId.equals(event._id)) ?? approved[0];
  return allTemplates.find((t) => t.id === design?.templateId);
}

/** Whether the plan pays our team to make the design. Then the customer does not change how it looks. They see this at once when they choose the plan, also before paying. */
export async function designedByTeam(event: EventDoc) {
  const main = event.coveredBy ? await Event.findById(event.coveredBy) : event;
  return Boolean(main && currentPlan(EVENT_KINDS[main.draft.eventType].group, main).customDesign);
}

export async function saveDraft(user: UserDoc, id: string, sent: Draft) {
  const event = await ownEvent(user, id);
  // A page that was left open must not put an older look over the design our team made.
  const draft = (await designedByTeam(event)) ? { ...sent, templateId: event.draft.templateId, lettering: event.draft.lettering } : sent;
  // Plans have different prices, so an invitation stays the kind of event it was made for.
  if (EVENT_KINDS[draft.eventType].group !== EVENT_KINDS[event.draft.eventType].group) throw new AppError(400, "The kind of event cannot be changed. Create a new invitation instead.");
  if (isCustomDesign(draft.templateId) && draft.templateId !== event.draft.templateId && (await ownDesign(event))?.id !== draft.templateId) throw new AppError(400, "Choose a design");
  await checkFiles(event, draft);
  event.set("draft", draft);
  await event.save();
  return event;
}

export function makeSlug(draft: Draft) {
  const words = coupleNames(draft).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
  return `${words || draft.eventType}-${randomSuffix(8)}`;
}

/**
 * One payment and one publish button cover a "package": the main invitation and,
 * when it has one, its second invitation (homecoming for a wedding, or the other way round).
 * Payments, the plan and the paid amount always belong to the main invitation.
 */
export async function ownPackage(user: UserDoc, id: string): Promise<{ main: EventDoc; second: EventDoc | null }> {
  const event = await ownEvent(user, id);
  const main = event.coveredBy ? await ownEvent(user, event.coveredBy.toString()) : event;
  return { main, second: await Event.findOne({ coveredBy: main._id, ownerId: user._id }) };
}

export function packageView(main: EventDoc, second: EventDoc | null, waitingPlanId?: string) {
  const first = eventView(main);
  const other = second ? eventView(second) : null;
  const both = coversBoth(main.planId);
  // Before paying, the space for the second invitation follows the plan they chose.
  const planCoversBoth = both || coversBoth(waitingPlanId ?? first.plan.id);
  const covered = other && both ? [first, other] : [first];
  return {
    main: first,
    second: other,
    events: other ? [first, other] : [first],
    /** The paid plan includes the second invitation. */
    coversBoth: both,
    planCoversBoth,
    /** A payment is being checked. */
    isWaiting: Boolean(waitingPlanId),
    /** Home shows an empty space for it. */
    hasEmptySpace: !other && planCoversBoth,
    canAddSecond: !other && (both || coversBoth(waitingPlanId)),
    isPaid: main.status === "paid" || main.status === "published",
    toPublish: covered.filter((event) => event.status === "paid").map((event) => event.id),
    toUpdate: covered.filter((event) => event.hasUnpublishedChanges).map((event) => event.id),
  };
}
export type PackageView = ReturnType<typeof packageView>;

export async function listPackages(user: UserDoc): Promise<PackageView[]> {
  const [events, waiting] = await Promise.all([listEvents(user), Order.find({ ownerId: user._id, status: "submitted" })]);
  return events
    .filter((event) => !event.coveredBy)
    .map((main) => packageView(main, events.find((event) => event.coveredBy?.equals(main._id)) ?? null, waiting.find((order) => order.eventId.equals(main._id))?.planId));
}

/** Unpaid drafts of the other type that can join this package, so nothing is typed twice. */
export async function joinableEvents(user: UserDoc, mainDraft: Draft) {
  const type = otherType(mainDraft.eventType);
  if (!type) return [];
  const drafts = await Event.find({ ownerId: user._id, status: "draft", coveredBy: { $exists: false }, "draft.eventType": type });
  const used = await Event.find({ coveredBy: { $in: drafts.map((draft) => draft._id) } });
  return drafts.filter((draft) => !used.some((event) => event.coveredBy?.equals(draft._id)));
}

/** Adds the second invitation: an existing draft, or a new one with its own date and venue. */
export async function addSecond(user: UserDoc, id: string, input: z.output<typeof secondSchema>) {
  const { main, second } = await ownPackage(user, id);
  const type = otherType(main.draft.eventType);
  if (!type) throw new AppError(400, "Only a wedding and a homecoming can share one payment.");
  if (second) throw new AppError(409, "This package already has both invitations.");
  const pending = await Order.findOne({ eventId: main._id, status: "submitted" });
  if (pending && !coversBoth(pending.planId)) throw new AppError(409, "Please wait until we have checked your payment.");
  // Paid already: ready to publish. Being checked: waits together with the main invitation.
  const status = coversBoth(main.planId) ? "paid" : pending ? "payment_submitted" : "draft";
  try {
    if ("existingId" in input) {
      const allowed = (await joinableEvents(user, main.draft)).some((event) => event.id === input.existingId);
      const joined = allowed && await Event.findOneAndUpdate(
        { _id: input.existingId, ownerId: user._id, status: "draft", coveredBy: { $exists: false } },
        { $set: { coveredBy: main._id, status } },
      );
      if (!joined) throw notFoundError();
      return;
    }
    const draft = {
      ...createDraft({ ...input, templateId: main.draft.templateId, eventType: type, names: main.draft.names }),
      language: main.draft.language,
    };
    await Event.create({ ownerId: user._id, draft, coveredBy: main._id, status });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new AppError(409, "This package already has both invitations.");
    throw error;
  }
}

function checkComplete({ draft }: EventDoc) {
  const which = eventLabel(draft).toLowerCase();
  if (!draft.names.some((name) => name.trim())) throw new AppError(400, `Add the name to your ${which} invitation first.`);
  if (!draft.venueName.trim()) throw new AppError(400, `Add the venue to your ${which} invitation first.`);
}

/** Publishes everything the payment covers, and updates what is already live on the same links. */
export async function publishPackage(user: UserDoc, id: string) {
  const { main, second } = await ownPackage(user, id);
  if (main.status !== "paid" && main.status !== "published") throw new AppError(403, "You can publish after your payment is approved.");
  const events = second && coversBoth(main.planId) ? [main, second] : [main];
  if (events.some((event) => isCustomDesign(event.draft.templateId)) && !hasCustomDesign(main.planId)) throw new AppError(403, "Your own design needs a customized plan. Upgrade your plan, or choose a design from our gallery.");
  events.forEach(checkComplete); // check all first, so it is never half published

  const tellGuests: string[] = [];
  for (const event of events) {
    const before = event.published;
    const now = event.draft;
    if (before && (["date", "time", "venueName", "venueAddress"] as const).some((key) => before[key] !== now[key])) tellGuests.push(eventLabel(now).toLowerCase());
    const updated = await Event.findOneAndUpdate(
      { _id: event._id, ownerId: user._id, status: { $in: ["paid", "published"] } },
      { $set: { published: now, status: "published", publishedAt: new Date(), slug: event.slug ?? makeSlug(now) } },
    );
    if (!updated) throw new AppError(409, "Something changed. Refresh the page and try again.");
  }
  return { tellGuests };
}

export async function publishedInvitation(slug: string): Promise<Draft | null> {
  if (!/^[a-z0-9-]{4,60}$/.test(slug)) return null;
  const event = await Event.findOne({ $or: [{ slug }, { addresses: slug }], status: "published" });
  return event?.published ?? null;
}

/** Only drafts with no payment can be deleted, so records of money are never lost. */
export async function deleteEvent(user: UserDoc, id: string) {
  const event = await ownEvent(user, id);
  if (event.status !== "draft" || event.paidAmount > 0 || (await Order.exists({ eventId: event._id }))) throw new AppError(400, "An invitation with a payment cannot be deleted here. Please contact us.");
  await Event.updateMany({ coveredBy: event._id, ownerId: user._id }, { $unset: { coveredBy: 1 } }); // the other invitation stays
  await Event.deleteOne({ _id: event._id, ownerId: user._id });
  // Its plans go with it. Guests who are also invited to another event stay there.
  await Guest.deleteMany({ ownerId: user._id, invites: { $size: 1 }, "invites.eventId": event._id });
  await Guest.updateMany({ "invites.eventId": event._id }, { $pull: { invites: { eventId: event._id } } });
  const files = await InvitationFile.find({ eventId: event._id });
  await Promise.all(files.map((file) => dropFile(file.fileId)));
  await InvitationFile.deleteMany({ eventId: event._id });
  await Promise.all([Table, FloorArea, Task, Cost, Vendor, Design, DesignPicture].map((model) => (model as typeof Table).deleteMany({ eventId: event._id })));
}
