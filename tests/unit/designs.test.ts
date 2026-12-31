import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { createDraft } from "@/lib/draft";
import { connectDb } from "@/server/db";
import { Event, User, type UserDoc } from "@/server/models";
import { draftSchema } from "@/server/schemas";
import { signUp } from "@/server/services/accounts";
import { adminDesign, adminDesigns, designPreview, designsToDo, findPicture, myDesign, myDesigns, replyToDesign, saveDesignSettings, sendDesignUpdate, startBothDesigns, startDesign } from "@/server/services/designs";
import { addSecond, createEvent, listEvents, listPackages, ownEvent, publishPackage, saveDraft } from "@/server/services/events";

vi.mock("@/generated/custom-templates", () => {
  const design = { name: "Your own design", theme: "floral", description: "", colours: { background: "#fff", ink: "#000", accent: "#000" }, slug: "", thumbnail: "" };
  return { customTemplates: [{ ...design, id: "custom/wv-one", category: "wedding" }, { ...design, id: "custom/wv-two", category: "wedding" }, { ...design, id: "custom/wv-party", category: "birthday" }] };
});

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("sketch")]);
const draft = createDraft({ templateId: "wedding/araliya", eventType: "wedding", names: ["Ama", "Ravi"], date: "2028-03-10", time: "10:15", venueName: "Lake Hall", venueAddress: "" });
const status = (promise: Promise<unknown>) => promise.then(() => "ok", (error) => error.status ?? error);
let ama: UserDoc, other: UserDoc, admin: UserDoc;
const account = (email: string) => signUp({ name: "Test", email, phone: "94770000000", password: "correct horse" });

beforeAll(async () => {
  await connectDb();
  [ama, other, admin] = await Promise.all([account("ama@example.com"), account("other@example.com"), account("admin@example.com")]);
  await User.updateOne({ _id: admin._id }, { $set: { role: "admin" } });
  admin.role = "admin";
});
afterAll(() => mongoose.disconnect());
beforeEach(async () => {
  await Promise.all(Object.values(mongoose.models).filter((model) => model.modelName !== "User").map((model) => model.deleteMany({})));
});

test("from idea to approved design", async () => {
  const event = await createEvent(ama, draft, "wedding-signature-custom");
  expect((await adminDesigns(admin)).map((d) => d.stage)).toEqual([undefined]);
  await startDesign(ama, event.id, "Blue lotus");
  expect(await myDesigns(ama)).toMatchObject([{ stage: "idea", hasPreview: false, updates: [{ by: "customer", text: "Blue lotus" }] }]);

  expect(await status(sendDesignUpdate(admin, event.id, { stage: "review", text: "Look" }))).toBe(400); // nothing to look at
  await sendDesignUpdate(admin, event.id, { stage: "designing", text: "First sketch" }, PNG);
  await saveDesignSettings(admin, event.id, { templateId: "custom/wv-one", dueDate: "2028-01-10" });
  expect(await status(replyToDesign(ama, event.id, { action: "approve" }))).toBe(409); // still being made
  await sendDesignUpdate(admin, event.id, { stage: "review", text: "Ready" });
  await replyToDesign(ama, event.id, { action: "reply", text: "Which font is it?" });
  expect((await myDesign(ama, event.id)).design.stage).toBe("review"); // a question is not a change
  expect((await adminDesigns(admin))[0].waitsForAnswer).toBe(true);
  await replyToDesign(ama, event.id, { action: "changes", text: "More blue" }, PNG);
  expect((await myDesign(ama, event.id)).design.updates[0]).toMatchObject({ by: "customer", pictureId: expect.any(String) });
  expect(await status(replyToDesign(ama, event.id, { action: "changes", text: "Again" }))).toBe(409);
  expect(await status(replyToDesign(ama, event.id, { action: "reply", text: "x" }, Buffer.from("%PDF-1.7")))).toBe(400);
  expect((await myDesign(ama, event.id)).design.stage).toBe("changes");
  await sendDesignUpdate(admin, event.id, { stage: "review", text: "Bluer" });
  await replyToDesign(ama, event.id, { action: "approve" });
  expect((await listEvents(ama)).map((e) => e.draft.templateId)).toEqual(["custom/wv-one"]);
  // The ready-made design is remembered.
  expect((await listPackages(ama))[0].events.map((e) => [e.usesOwnDesign, e.readyDesign?.name])).toEqual([[true, "Araliya"]]);
  expect(await status(saveDesignSettings(admin, event.id, { templateId: "custom/wv-two", dueDate: "" }))).toBe(409);
  expect((await adminDesign(admin, event.id)).design?.stage).toBe("approved");
  expect([(await adminDesigns(admin))[0].waitsForAnswer, await designsToDo()]).toEqual([false, 0]);
  await replyToDesign(ama, event.id, { action: "reply", text: "Thank you!" }); // they can still write
  expect([(await myDesign(ama, event.id)).design.stage, await designsToDo()]).toEqual(["approved", 1]);
});

test.each(["wedding-signature-custom", "wedding-signature-luxe"])("%s has one project for the wedding and one for the homecoming", async (planId) => {
  const event = await createEvent(ama, draft, planId);
  expect(await adminDesigns(admin)).toMatchObject([{ project: 1, missing: "homecoming" }]);
  expect((await adminDesign(admin, event.id)).projects.map((p) => Boolean(p.id))).toEqual([true, false]);
  await addSecond(ama, event.id, { date: "2028-03-12", time: "18:00", venueName: "Home", venueAddress: "" });
  const second = (await listEvents(ama))[1];
  expect((await adminDesigns(admin)).map((d) => [d.id, d.project, d.missing])).toEqual([[event.id, 1, null], [second.id, 2, null]]);
  await startDesign(ama, event.id, "Blue lotus");
  await startDesign(ama, second.id, "Gold lamps");
  expect((await myDesign(ama, second.id)).design.updates.map((u) => u.text)).toEqual(["Gold lamps"]);

  const approve = async (id: string, templateId: string) => {
    await saveDesignSettings(admin, id, { templateId, dueDate: "" });
    await sendDesignUpdate(admin, id, { stage: "review", text: "Ready" });
    await replyToDesign(ama, id, { action: "approve" });
  };
  const used = async () => (await listEvents(ama)).map((e) => e.draft.templateId);
  await approve(event.id, "custom/wv-one");
  expect(await used()).toEqual(["custom/wv-one", "wedding/araliya"]); // the homecoming waits for its own
  expect((await myDesign(ama, second.id)).projects).toMatchObject([{ label: "Wedding", started: true }, { label: "Homecoming", started: true }]);
  await approve(second.id, "custom/wv-two");
  expect(await used()).toEqual(["custom/wv-one", "custom/wv-two"]);
  expect((await designPreview(ama, second.id)).templateId).toBe("custom/wv-two");
  expect(await status(myDesign(other, second.id))).toBe(404);
  // On a plan with one project, the second one is kept, and a new one cannot be started.
  await Event.updateOne({ _id: event._id }, { $set: { chosenPlanId: "wedding-complete" } });
  expect((await myDesign(ama, second.id)).design.stage).toBe("approved");
  const custom = await createEvent(other, draft, "wedding-complete");
  await addSecond(other, custom.id, { date: "2028-03-12", time: "18:00", venueName: "Home", venueAddress: "" });
  expect(await status(adminDesign(admin, (await listEvents(other))[1].id))).toBe(404);
});

test("the wedding and homecoming details and ideas are sent together", async () => {
  const part = { time: "10:15", venueName: "Lake Hall", venueAddress: "", idea: "Blue lotus", date: "2028-03-11" };
  const event = await createEvent(ama, draft, "wedding-signature-custom");
  expect(await status(startBothDesigns(ama, event.id, { wedding: part, homecoming: { ...part, date: "" } }))).toBe(400);
  expect([await myDesigns(ama), (await listEvents(ama)).length]).toEqual([[], 1]); // never half saved
  expect(await status(startBothDesigns(other, event.id, { wedding: part }))).toBe(404);
  await startBothDesigns(ama, event.id, { wedding: part, homecoming: { ...part, date: "2028-03-14", venueName: "Family Home", idea: "Gold lamps" } });
  const events = await listEvents(ama);
  expect(events.map((e) => [e.draft.eventType, e.draft.date, e.draft.venueName, e.draft.names.join()])).toEqual([["wedding", "2028-03-11", "Lake Hall", "Ama,Ravi"], ["homecoming", "2028-03-14", "Family Home", "Ama,Ravi"]]);
  expect(await Promise.all(events.map(async (e) => (await myDesign(ama, e.id)).design.updates[0].text))).toEqual(["Blue lotus", "Gold lamps"]);
  const essential = await createEvent(ama, draft, "wedding-essential");
  expect(await status(startBothDesigns(ama, essential.id, { wedding: part }))).toBe(409);
});

test("a design is seen and used only by its own customer", async () => {
  const event = await createEvent(ama, draft);
  await saveDesignSettings(admin, event.id, { templateId: "custom/wv-one", dueDate: "" });
  await sendDesignUpdate(admin, event.id, { stage: "designing", text: "Sketch" }, PNG);
  const picture = (await myDesign(ama, event.id)).design.updates[0].pictureId!;
  expect((await designPreview(ama, event.id, "custom/wv-two")).templateId).toBe("custom/wv-one"); // only the chosen one
  expect((await designPreview(admin, event.id, "custom/wv-two")).templateId).toBe("custom/wv-two");
  expect((await findPicture(ama, picture)).contentType).toBe("image/png");
  const refused = await Promise.all([
    designPreview(other, event.id), findPicture(other, picture), myDesign(other, event.id), startDesign(other, event.id, "x"), replyToDesign(other, event.id, { action: "approve" }),
    adminDesigns(ama), adminDesign(ama, event.id), saveDesignSettings(ama, event.id, { templateId: "custom/wv-one", dueDate: "" }), sendDesignUpdate(ama, event.id, { stage: "review", text: "x" }),
  ].map(status));
  expect(refused).toEqual(refused.map(() => 404));
  expect(await status(saveDesignSettings(admin, event.id, { templateId: "custom/wv-party", dueDate: "" }))).toBe(400);
  expect(await status(sendDesignUpdate(admin, event.id, { stage: "designing", text: "x" }, Buffer.from("%PDF-1.7")))).toBe(400);

  const mine = { ...draft, templateId: "custom/wv-one" };
  expect(draftSchema.safeParse(mine).success).toBe(true);
  expect(await status(createEvent(other, mine))).toBe(400);
  expect(await status(saveDraft(other, (await createEvent(other, draft)).id, mine))).toBe(400);
  expect(await status(saveDraft(ama, event.id, mine))).toBe(400); // not approved yet
});

test("a custom design is published only on a customized plan", async () => {
  const event = await createEvent(ama, draft);
  await saveDesignSettings(admin, event.id, { templateId: "custom/wv-one", dueDate: "" });
  await sendDesignUpdate(admin, event.id, { stage: "review", text: "Ready" });
  await replyToDesign(ama, event.id, { action: "approve" });
  await Event.updateOne({ _id: event._id }, { $set: { status: "paid", planId: "wedding-essential", paidAmount: 5000 } });
  expect(await status(publishPackage(ama, event.id))).toBe(403);
  // They can go back to a gallery design, and to their own again.
  await saveDraft(ama, event.id, draft);
  await saveDraft(ama, event.id, { ...draft, templateId: "custom/wv-one" });
  await Event.updateOne({ _id: event._id }, { $set: { planId: "wedding-signature-custom" } });
  await publishPackage(ama, event.id);
  expect((await ownEvent(ama, event.id)).published?.templateId).toBe("custom/wv-one");
});
