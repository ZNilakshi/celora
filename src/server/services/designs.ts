import "server-only";
import type { z } from "zod";
import { CUSTOM_DESIGN_PLANS, hasTwoDesigns, PLANS } from "@/config/plans";
import { customTemplates } from "@/generated/custom-templates";
import { APPROVED_TEXT, designCode, isCustomDesign, type DesignView } from "@/lib/design";
import { coupleNames, createDraft, eventLabel, otherType } from "@/lib/draft";
import { EVENT_KINDS } from "@/lib/event-types";
import { currentPlan } from "@/lib/pricing";
import { AppError, notFoundError } from "@/server/errors";
import { Design, DesignPicture, Event, Support, User, type DesignDoc, type EventDoc, type UserDoc } from "@/server/models";
import { idSchema, type designReplySchema, type designRequestSchema, type designSettingsSchema, type designUpdateSchema } from "@/server/schemas";
import { addSecond, ownPackage } from "@/server/services/events";
import { MAX_RECEIPT_BYTES, receiptType } from "@/server/services/orders";

const MAX_UPDATES = 200;
const MAX_CUSTOMER_PICTURES = 20;
type NewUpdate = { by: "team" | "customer"; text: string; pictureId?: unknown };

function designView(design: DesignDoc): DesignView {
  return {
    eventId: design.eventId.toString(), stage: design.stage, dueDate: design.dueDate, hasPreview: Boolean(design.templateId),
    updates: design.updates.map((u) => ({ id: u._id.toString(), by: u.by, text: u.text, pictureId: u.pictureId?.toString(), at: u.at.toISOString() })).reverse(),
  };
}

async function addUpdate(event: EventDoc, update: NewUpdate, stage?: DesignView["stage"]) {
  await Design.updateOne(
    { eventId: event._id },
    { $push: { updates: { $each: [{ ...update, at: new Date() }], $slice: -MAX_UPDATES } }, $setOnInsert: { ownerId: event.ownerId, ...(!stage && { stage: "idea" }) }, ...(stage && { $set: { stage } }) },
    { upsert: true },
  );
}

const planOf = (main: EventDoc) => currentPlan(EVENT_KINDS[main.draft.eventType].group, main);

/**
 * The invitation that a design project belongs to. Most plans have one project, kept with the main invitation.
 * The Signature plans have two, so their second invitation has its own. A project that was started is still found after a plan change.
 */
async function projectOf(user: UserDoc, eventId: string) {
  const { main, second } = await ownPackage(user, eventId);
  const own = second?.id === eventId && (hasTwoDesigns(planOf(main).id) || (await Design.exists({ eventId: second._id })));
  return own && second ? second : main;
}

async function savePicture(event: EventDoc, data: Buffer) {
  const contentType = receiptType(data);
  if (!contentType?.startsWith("image/")) throw new AppError(400, "Use a JPG, PNG or WebP picture.");
  if (data.length > MAX_RECEIPT_BYTES) throw new AppError(413, "The picture must be 5 MB or smaller.");
  return (await DesignPicture.create({ eventId: event._id, ownerId: event.ownerId, contentType, data }))._id;
}

/** The customer sent an idea from one of their invitations. */
export async function startDesign(user: UserDoc, eventId: string, idea: string) {
  await addUpdate(await projectOf(user, eventId), { by: "customer", text: idea });
}

type BriefInput = Pick<z.output<typeof designRequestSchema>, "wedding" | "homecoming">;
/** The details and ideas of the wedding and the homecoming, sent together. Adds the second invitation when it is new. */
export async function startBothDesigns(user: UserDoc, eventId: string, input: BriefInput) {
  const { main, second } = await ownPackage(user, eventId);
  if (!hasTwoDesigns(planOf(main).id)) throw new AppError(409, "Your plan has changed. Refresh the page and try again.");
  const parts = (["wedding", "homecoming"] as const).flatMap((type) => (input[type] ? [{ type, ...input[type] }] : []));
  for (const { type, date, time, venueName } of parts) { // check all first, so it is never half saved
    if (!date) throw new AppError(400, `Choose the ${type} date.`);
    if (!time) throw new AppError(400, `Choose the ${type} start time.`);
    if (!venueName) throw new AppError(400, `Enter the ${type} venue.`);
  }
  const have = (type: string) => [main, second].find((event) => event?.draft.eventType === type);
  const added = parts.find(({ type }) => !have(type));
  if (added) await addSecond(user, main.id, added);
  const { second: latest } = await ownPackage(user, main.id);
  for (const { type, idea, date, time, venueName, venueAddress } of parts) {
    const event = have(type) ?? latest;
    if (!event) throw notFoundError();
    const { draft } = event;
    const replyBy = draft.date === date ? draft.replyBy : createDraft({ ...draft, date, time, venueName, venueAddress }).replyBy;
    event.set("draft", { ...draft, date, time, venueName, venueAddress, replyBy });
    await event.save();
    await addUpdate(event, { by: "customer", text: idea });
  }
}

export async function myDesigns(user: UserDoc): Promise<DesignView[]> {
  return (await Design.find({ ownerId: user._id })).map(designView);
}

export async function myDesign(user: UserDoc, eventId: string) {
  const event = await projectOf(user, eventId);
  const design = await Design.findOne({ eventId: event._id });
  if (!design) throw notFoundError();
  const { main, second } = await ownPackage(user, eventId);
  const pair = hasTwoDesigns(planOf(main).id) && second ? [main, second] : [event];
  const started = await Design.find({ eventId: { $in: pair.map((e) => e._id) } });
  return {
    event, design: designView(design),
    /** Both designs of a plan with two. */
    projects: pair.map((e) => ({ id: e.id as string, label: eventLabel(e.draft), started: started.some((d) => d.eventId.equals(e._id)) })),
  };
}

/** The customer approves the design, or writes to the team. */
export async function replyToDesign(user: UserDoc, eventId: string, input: z.output<typeof designReplySchema>, picture?: Buffer) {
  const project = await projectOf(user, eventId);
  const design = await Design.findOne({ eventId: project._id });
  if (!design) throw notFoundError();
  if (input.action !== "approve") {
    if (input.action === "changes" && design.stage !== "review") throw new AppError(409, "This design is not waiting for your check. Send a message instead.");
    if (picture && design.updates.filter((u) => u.by === "customer" && u.pictureId).length >= MAX_CUSTOMER_PICTURES) throw new AppError(400, `You can send up to ${MAX_CUSTOMER_PICTURES} pictures. Please describe the rest in words.`);
    return addUpdate(project, { by: "customer", text: input.text, pictureId: picture && (await savePicture(project, picture)) }, input.action === "changes" ? "changes" : design.stage);
  }
  // Only while it is waiting for the customer, and only if the team did not change the design meanwhile.
  const approved = design.templateId && (await Design.findOneAndUpdate({ _id: design._id, stage: "review", templateId: design.templateId }, { $set: { stage: "approved" } }));
  if (!approved) throw new AppError(409, "This design is not ready to approve yet. Refresh the page and look again.");
  const before = project.draft.templateId;
  await Event.updateOne({ _id: project._id }, { $set: { "draft.templateId": approved.templateId, ...(!isCustomDesign(before) && { earlierTemplateId: before }) } });
  await addUpdate(project, { by: "customer", text: APPROVED_TEXT }, "approved");
}

/** For the live preview: the owner sees the design chosen for them, and an admin may try any design first. */
export async function designPreview(user: UserDoc, eventId: string, wanted?: unknown) {
  if (user.role === "admin") {
    const event = idSchema.safeParse(eventId).success ? await Event.findById(eventId) : null;
    if (!event) throw notFoundError();
    const templateId = customTemplates.find((t) => t.id === wanted)?.id ?? (await Design.findOne({ eventId: event._id }))?.templateId;
    if (!templateId) throw notFoundError();
    return { draft: event.draft, templateId };
  }
  const event = await projectOf(user, eventId);
  const design = await Design.findOne({ eventId: event._id });
  if (!design?.templateId) throw notFoundError();
  return { draft: event.draft, templateId: design.templateId };
}

export async function findPicture(user: UserDoc, id: string) {
  const picture = idSchema.safeParse(id).success ? await DesignPicture.findOne({ _id: id, ...(user.role === "admin" ? {} : { ownerId: user._id }) }) : null;
  if (!picture) throw notFoundError();
  return picture;
}

function onlyAdmin(user: UserDoc) {
  if (user.role !== "admin") throw notFoundError();
}

const TO_DO = ["changes", "idea", "designing", "review", "approved"];
/** Everyone who chose a customized plan or sent an idea. Those waiting for the team come first. */
export async function adminDesigns(admin: UserDoc) {
  onlyAdmin(admin);
  const designs = await Design.find();
  const plans = CUSTOM_DESIGN_PLANS.map((plan) => plan.id);
  const started = designs.map((d) => d.eventId);
  const mains = await Event.find({ coveredBy: { $exists: false }, $or: [{ _id: { $in: started } }, { planId: { $in: plans } }, { chosenPlanId: { $in: plans } }] }).sort({ createdAt: -1 }).limit(300);
  const pairs = mains.filter((main) => hasTwoDesigns(planOf(main).id));
  const seconds = await Event.find({ $or: [{ coveredBy: { $in: pairs.map((main) => main._id) } }, { coveredBy: { $exists: true }, _id: { $in: started } }] });
  const others = await Event.find({ _id: { $in: seconds.map((second) => second.coveredBy) } });
  const users = await User.find({ _id: { $in: [...mains, ...seconds].map((e) => e.ownerId) } });
  return [...mains, ...seconds].map((event) => {
    const main = event.coveredBy ? others.find((e) => e._id.equals(event.coveredBy)) ?? event : event;
    const design = designs.find((d) => d.eventId.equals(event._id));
    const second = seconds.some((e) => e.coveredBy?.equals(main._id));
    return {
      id: event.id as string, name: `${coupleNames(event.draft)}, ${eventLabel(event.draft).toLowerCase()}`, customer: users.find((u) => u._id.equals(event.ownerId))?.name ?? "Deleted account",
      plan: PLANS.find((plan) => plan.id === (main.planId ?? main.chosenPlanId))?.name, paid: Boolean(main.planId), stage: design?.stage, dueDate: design?.dueDate, date: event.draft.date,
      waitsForAnswer: Boolean(design && design.updates.at(-1)?.by === "customer" && design.updates.at(-1)?.text !== APPROVED_TEXT),
      /** For plans with 2 projects. */
      project: hasTwoDesigns(planOf(main).id) ? (event === main ? 1 : 2) : undefined, missing: hasTwoDesigns(planOf(main).id) && !second ? otherType(event.draft.eventType) : null,
    };
  }).sort((a, b) => Number(b.waitsForAnswer) - Number(a.waitsForAnswer) || TO_DO.indexOf(a.stage ?? "idea") - TO_DO.indexOf(b.stage ?? "idea"));
}
/** New ideas, changes to make, and messages without an answer. */
export const designsToDo = () => Design.countDocuments({ $or: [{ stage: { $in: ["idea", "changes"] } }, { $expr: { $and: [{ $eq: [{ $last: "$updates.by" }, "customer"] }, { $ne: [{ $last: "$updates.text" }, APPROVED_TEXT] }] } }] });

/** The invitation of one project, and the main invitation, which has the plan. */
async function adminProject(admin: UserDoc, eventId: string) {
  onlyAdmin(admin);
  const event = idSchema.safeParse(eventId).success ? await Event.findById(eventId) : null;
  const main = event?.coveredBy ? await Event.findById(event.coveredBy) : event;
  if (!event || !main) throw notFoundError();
  // The second invitation has a project only on a plan with two, or when one was started.
  if (event !== main && !hasTwoDesigns(planOf(main).id) && !(await Design.exists({ eventId: event._id }))) throw notFoundError();
  return { event, main };
}
const adminEvent = async (admin: UserDoc, eventId: string) => (await adminProject(admin, eventId)).event;
const designsFor = (event: EventDoc) => customTemplates.filter((t) => t.category === EVENT_KINDS[event.draft.eventType].group);

export async function adminDesign(admin: UserDoc, eventId: string) {
  const { event, main } = await adminProject(admin, eventId);
  const [second, design, owner, ideas] = await Promise.all([Event.findOne({ coveredBy: main._id }), Design.findOne({ eventId: event._id }), User.findById(event.ownerId), Support.find({ userId: event.ownerId, topic: /design idea$/ }).sort({ createdAt: -1 }).limit(10)]);
  const two = hasTwoDesigns(planOf(main).id);
  return {
    /** Both projects of a plan with two. No id: the customer has not added that invitation yet. */
    projects: two ? [main, second].map((e) => ({ id: e?.id as string | undefined, label: e ? eventLabel(e.draft) : otherType(main.draft.eventType) ?? "", current: e?.id === event.id })) : [],
    id: event.id as string, code: designCode(event.id), draft: event.draft, group: EVENT_KINDS[event.draft.eventType].group, paidPlan: PLANS.find((plan) => plan.id === main.planId)?.name,
    customer: { name: owner?.name ?? "Deleted account", email: owner?.email ?? "", phone: owner?.phone ?? "" },
    ideas: ideas.map((idea) => ({ id: idea.id as string, text: idea.text, phone: idea.phone, at: idea.createdAt.toISOString() })),
    templateId: design?.templateId, /** This project's own design first, so another customer's is not chosen by mistake. */
    choices: designsFor(event).map(({ id, slug }) => {
      const sibling = [main, second].find((e) => e && e.id !== event.id && designCode(e.id) === slug);
      const own = slug === designCode(event.id);
      return { id, own, other: !own && !sibling, name: own ? `This project's design (${slug})` : sibling ? `Their ${eventLabel(sibling.draft).toLowerCase()} design (${slug})` : `Made for another customer (${slug})` };
    }).sort((a, b) => Number(b.own) - Number(a.own)), design: design && designView(design),
  };
}

/** Which design the customer sees, and when it will be ready. */
export async function saveDesignSettings(admin: UserDoc, eventId: string, input: z.output<typeof designSettingsSchema>) {
  const event = await adminEvent(admin, eventId);
  if (input.templateId && !designsFor(event).some((t) => t.id === input.templateId)) throw new AppError(400, "This design is for another kind of event, or its folder is missing.");
  const before = await Design.findOne({ eventId: event._id });
  if (before?.stage === "approved" && before.templateId !== (input.templateId || undefined)) throw new AppError(409, "The customer approved this design. Send an update with a different progress step first.");
  const empty = { ...(!input.templateId && { templateId: 1 }), ...(!input.dueDate && { dueDate: 1 }) };
  await Design.updateOne({ eventId: event._id }, {
    $set: { ...(input.templateId && { templateId: input.templateId }), ...(input.dueDate && { dueDate: input.dueDate }) },
    ...(Object.keys(empty).length && { $unset: empty }), $setOnInsert: { ownerId: event.ownerId, stage: "designing" },
  }, { upsert: true });
}

export async function sendDesignUpdate(admin: UserDoc, eventId: string, { stage, text }: z.output<typeof designUpdateSchema>, picture?: Buffer) {
  const event = await adminEvent(admin, eventId);
  if (stage === "review" && !(await Design.exists({ eventId: event._id, templateId: { $exists: true } }))) throw new AppError(400, "Choose the design to show first. The customer needs a preview to approve.");
  const pictureId = picture && (await savePicture(event, picture));
  await addUpdate(event, { by: "team", text, pictureId }, stage);
}
