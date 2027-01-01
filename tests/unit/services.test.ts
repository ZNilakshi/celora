import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { createDraft } from "@/lib/draft";
import { currentPlan, planOptions, quote } from "@/lib/pricing";
import { connectDb } from "@/server/db";
import { Event, Order, Receipt, ResetToken, User, type UserDoc } from "@/server/models";
import { rateLimit } from "@/server/rate-limit";
import { draftSchema, signUpSchema } from "@/server/schemas";
import { finishReset, signIn, signUp, startReset } from "@/server/services/accounts";
import { adminCustomers, adminOrder, adminOrders, adminOverview } from "@/server/services/admin";
import { createEvent, deleteEvent, listEvents, ownEvent, ownPackage, packageView, publishedInvitation, publishPackage, saveDraft, addSecond } from "@/server/services/events";
import { changeAddress, checkAddress } from "@/server/services/addresses";
import { choosePlan, eventOrders, findReceipt, receiptType, reviewOrder, submitPayment } from "@/server/services/orders";
import { guestMessage, guestRows } from "@/server/services/guests";
import { savePlannerSettings } from "@/server/services/planner";
import { saveBankDetails } from "@/server/services/settings";

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from("test slip")]);
const BANK = { bankName: "Test Bank", branch: "Test", accountName: "Test Account", accountNumber: "0000000000" };
const draft = createDraft({ templateId: "wedding/araliya", eventType: "wedding", names: ["Ama", "Ravi"], date: "2028-03-10", time: "10:15", venueName: "Lake Hall", venueAddress: "Kandy" });

let ama: UserDoc, other: UserDoc, admin: UserDoc;
const account = (email: string) => signUp({ name: "Test", email, phone: "94770000000", password: "correct horse" });
const pay = (eventId: string, planId: string, expectedAmount: number, guestGallery = false, user = ama, file = PNG) =>
  submitPayment(user, eventId, { planId, guestGallery, expectedAmount, reference: "" }, file);
const status = (promise: Promise<unknown>) => promise.then(() => "ok", (error) => error.status ?? error);

// Hashing passwords is slow on purpose, so the accounts are made once.
beforeAll(async () => {
  await connectDb();
  [ama, other, admin] = await Promise.all([account("ama@example.com"), account("other@example.com"), account("admin@example.com")]);
  admin.role = "admin";
  await admin.save();
});
afterAll(() => mongoose.disconnect());
beforeEach(async () => {
  await Promise.all(Object.values(mongoose.models).filter((model) => model.modelName !== "User").map((model) => model.deleteMany({})));
  await saveBankDetails(admin, BANK);
});

test("one user cannot read or change another's data", async () => {
  const event = await createEvent(ama, draft);
  const order = await pay(event.id, "wedding-essential", 5000);
  expect(await status(ownEvent(other, event.id))).toBe(404);
  expect(await status(saveDraft(other, event.id, { ...draft, message: "hacked" }))).toBe(404);
  expect(await status(deleteEvent(other, event.id))).toBe(404);
  expect(await status(publishPackage(other, event.id))).toBe(404);
  expect(await status(pay(event.id, "wedding-essential", 5000, false, other))).toBe(404);
  expect(await status(findReceipt(other, order.id))).toBe(404);
  expect(await eventOrders(other, event.id)).toHaveLength(0);
  expect(await listEvents(other)).toHaveLength(0);
  expect((await ownEvent(ama, event.id)).draft.message).toBe(draft.message);
  expect((await findReceipt(ama, order.id)).contentType).toBe("image/png");
  expect((await findReceipt(admin, order.id)).data.equals(PNG)).toBe(true);
});

test("customers cannot use admin functions, even on their own payment", async () => {
  const event = await createEvent(ama, draft);
  const order = await pay(event.id, "wedding-essential", 5000);
  expect(await status(reviewOrder(ama, order.id, { decision: "approve" }))).toBe(404);
  expect(await status(saveBankDetails(ama, { ...BANK, accountNumber: "999999" }))).toBe(404);
  expect(await status(adminOverview(ama))).toBe(404);
  expect(await status(adminOrders(ama, "submitted"))).toBe(404);
  expect(await status(adminOrder(ama, order.id))).toBe(404);
  expect(await status(adminCustomers(ama))).toBe(404);
});

test("an unpaid invitation cannot publish at any stage before approval", async () => {
  const event = await createEvent(ama, draft);
  expect(await status(publishPackage(ama, event.id))).toBe(403);
  const first = await pay(event.id, "wedding-essential", 5000);
  expect(await status(publishPackage(ama, event.id))).toBe(403);
  await reviewOrder(admin, first.id, { decision: "reject", reason: "Not received" });
  expect((await ownEvent(ama, event.id)).status).toBe("rejected");
  expect(await status(publishPackage(ama, event.id))).toBe(403);
  const second = await pay(event.id, "wedding-essential", 5000);
  await reviewOrder(admin, second.id, { decision: "approve" });
  await publishPackage(ama, event.id);
  const live = await ownEvent(ama, event.id);
  expect(live.slug).toMatch(/^ama-ravi-[a-z0-9]{8}$/);
  expect((await publishedInvitation(live.slug!))?.names).toEqual(["Ama", "Ravi"]);
});

test("guests see edits only after Update, on the same link", async () => {
  const event = await createEvent(ama, draft);
  await reviewOrder(admin, (await pay(event.id, "wedding-essential", 5000)).id, { decision: "approve" });
  await publishPackage(ama, event.id);
  const slug = (await ownEvent(ama, event.id)).slug!;
  await saveDraft(ama, event.id, { ...draft, message: "New words" });
  expect((await publishedInvitation(slug))?.message).toBe(draft.message);
  expect(await publishPackage(ama, event.id)).toEqual({ tellGuests: [] });
  await saveDraft(ama, event.id, { ...draft, venueName: "New Hall" });
  const again = await publishPackage(ama, event.id);
  expect(again.tellGuests).toEqual(["wedding"]);
  expect((await ownEvent(ama, event.id)).slug).toBe(slug);
  expect((await publishedInvitation(slug))?.venueName).toBe("New Hall");
});

const HOMECOMING = { date: "2028-03-12", time: "18:00", venueName: "Family Home", venueAddress: "Galle" };

test.each([["wedding-complete", 10000], ["wedding-signature-custom", 20000]])("%s: one payment and one publish cover both invitations", async (planId, amount) => {
  const event = await createEvent(ama, draft);
  await addSecond(ama, event.id, HOMECOMING);
  const second = (await ownPackage(ama, event.id)).second!;
  expect(second.draft).toMatchObject({ eventType: "homecoming", names: ["Ama", "Ravi"], ...HOMECOMING });
  expect(await status(publishPackage(ama, second.id))).toBe(403); // joining a package never skips the payment

  const order = await pay(second.id, planId, amount); // from either invitation it is the same payment
  expect(order.eventId.equals(event._id)).toBe(true);
  expect(await status(pay(event.id, planId, amount))).toBe(409);
  await reviewOrder(admin, order.id, { decision: "reject", reason: "Not received" });
  expect((await listEvents(ama)).map((e) => e.status)).toEqual(["rejected", "rejected"]);
  const again = await pay(event.id, planId, amount);
  await reviewOrder(admin, again.id, { decision: "approve" });
  await reviewOrder(admin, again.id, { decision: "approve" }); // finishing twice changes nothing
  expect((await listEvents(ama)).map((e) => e.status)).toEqual(["paid", "paid"]);

  await publishPackage(ama, event.id);
  const live = await listEvents(ama);
  expect(live.map((e) => e.status)).toEqual(["published", "published"]);
  expect((await publishedInvitation(live[1].slug!))?.venueName).toBe("Family Home");
  expect(await Order.countDocuments({ status: "approved" })).toBe(1);
});

test("an existing homecoming draft joins, and nothing publishes when one is incomplete", async () => {
  const event = await createEvent(ama, draft);
  const homecoming = await createEvent(ama, { ...draft, eventType: "homecoming", venueName: "" });
  const foreign = await createEvent(other, { ...draft, eventType: "homecoming" });
  const wedding2 = await createEvent(ama, draft);
  expect(await status(addSecond(ama, event.id, { existingId: foreign.id }))).toBe(404);
  expect(await status(addSecond(ama, event.id, { existingId: wedding2.id }))).toBe(404);
  expect(await status(addSecond(other, event.id, HOMECOMING))).toBe(404);
  await addSecond(ama, event.id, { existingId: homecoming.id });
  expect(await status(addSecond(ama, event.id, HOMECOMING))).toBe(409);
  await reviewOrder(admin, (await pay(event.id, "wedding-complete", 10000)).id, { decision: "approve" });
  expect(await status(publishPackage(ama, event.id))).toBe(400);
  expect((await ownEvent(ama, event.id)).status).toBe("paid");
});

test("the second invitation can be added while the payment is checked, or after it", async () => {
  const event = await createEvent(ama, draft);
  const order = await pay(event.id, "wedding-complete", 10000);
  await addSecond(ama, event.id, HOMECOMING);
  await reviewOrder(admin, order.id, { decision: "approve" });
  expect((await listEvents(ama)).map((e) => e.status)).toEqual(["paid", "paid"]);

  const single = await createEvent(other, draft);
  await reviewOrder(admin, (await pay(single.id, "wedding-signature-custom", 20000, false, other)).id, { decision: "approve" });
  await publishPackage(other, single.id);
  await addSecond(other, single.id, HOMECOMING);
  const { main, second } = await ownPackage(other, single.id);
  expect(packageView(main, second).toPublish).toEqual([second!.id]);
});

test("a plan for one invitation does not cover the second", async () => {
  const event = await createEvent(ama, draft);
  await addSecond(ama, event.id, HOMECOMING);
  await reviewOrder(admin, (await pay(event.id, "wedding-essential", 5000)).id, { decision: "approve" });
  const [first, second] = await listEvents(ama);
  expect([first.status, second.status, second.coveredBy]).toEqual(["paid", "draft", undefined]);
  await publishPackage(ama, event.id);
  expect(await status(publishPackage(ama, second.id))).toBe(403);
  // Also when it is added after the payment.
  await addSecond(ama, event.id, { existingId: second.id });
  await publishPackage(ama, event.id);
  expect((await ownEvent(ama, second.id)).status).toBe("draft");
});

test("Home has a space for each invitation in the chosen plan, and keeps what was made", async () => {
  const view = async (id: string, waiting?: string) => { const { main, second } = await ownPackage(ama, id); return packageView(main, second, waiting); };
  const event = await createEvent(ama, draft, "wedding-essential");
  expect((await view(event.id)).hasEmptySpace).toBe(false);
  await choosePlan(ama, event.id, "wedding-complete");
  expect((await view(event.id)).hasEmptySpace).toBe(true);
  expect((await view(event.id, "wedding-essential")).hasEmptySpace).toBe(false); // that one is being checked
  await addSecond(ama, event.id, HOMECOMING);
  expect(await view(event.id)).toMatchObject({ hasEmptySpace: false, planCoversBoth: true, events: [{ draft }, {}] });
  await choosePlan(ama, event.id, "wedding-essential");
  expect(await view(event.id)).toMatchObject({ planCoversBoth: false, events: [{}, {}] }); // still there
  expect((await view((await createEvent(ama, { ...draft, eventType: "birthday" }, "birthday-complete")).id)).hasEmptySpace).toBe(false);

  // A paid Essential wedding is upgraded: the live wedding stays, and the homecoming is published after payment.
  const paid = await createEvent(ama, draft, "wedding-essential");
  await reviewOrder(admin, (await pay(paid.id, "wedding-essential", 5000)).id, { decision: "approve" });
  await publishPackage(ama, paid.id);
  await choosePlan(ama, paid.id, "wedding-complete");
  await addSecond(ama, paid.id, HOMECOMING);
  expect((await view(paid.id)).toPublish).toEqual([]);
  await reviewOrder(admin, (await pay(paid.id, "wedding-complete", 5000)).id, { decision: "approve" });
  const after = await view(paid.id);
  expect([after.main.status, after.toPublish]).toEqual(["published", [after.second!.id]]);
});

test("plans go up by paying the difference, and never down", async () => {
  const event = await createEvent(ama, draft);
  await reviewOrder(admin, (await pay(event.id, "wedding-essential", 7000, true)).id, { decision: "approve" });
  await publishPackage(ama, event.id);
  const upgrade = await pay(event.id, "wedding-complete", 5000);
  expect((await ownEvent(ama, event.id)).status).toBe("published");
  await reviewOrder(admin, upgrade.id, { decision: "approve" });
  expect(await ownEvent(ama, event.id)).toMatchObject({ planId: "wedding-complete", guestGallery: true, paidAmount: 12000, status: "published" });
  expect(await status(pay(event.id, "wedding-essential", 5000))).toBe(400);
  expect(quote("wedding", { planId: "wedding-complete", guestGallery: true, paidAmount: 12000 }, "wedding-signature-custom", false)?.amount).toBe(8000);
  expect(planOptions("wedding", "wedding-complete").map((p) => p.id)).toEqual(["wedding-complete", "wedding-signature-custom"]);
});

test("Signature Luxe is no longer sold, but still works for those who have it", async () => {
  const luxe = "wedding-signature-luxe", nothing = { guestGallery: false, paidAmount: 0 };
  expect(quote("wedding", nothing, luxe, false)).toBeNull();
  const event = await createEvent(ama, draft, luxe);
  expect(event.chosenPlanId).toBeUndefined();
  expect(await status(choosePlan(ama, event.id, luxe))).toBe(400);
  expect(await status(pay(event.id, luxe, 100000))).not.toBe("ok");
  // Chosen before, but not paid: the customized plan that is still sold.
  expect(currentPlan("wedding", { chosenPlanId: luxe }).id).toBe("wedding-signature-custom");
  // Paid before: nothing changes, and the homecoming is still covered.
  await Event.updateOne({ _id: event._id }, { $set: { status: "paid", planId: luxe, paidAmount: 100000, guestGallery: true } });
  expect(planOptions("wedding", luxe).map((p) => p.id)).toEqual([luxe]);
  await addSecond(ama, event.id, HOMECOMING);
  await publishPackage(ama, event.id);
  expect((await listEvents(ama)).map((e) => e.status)).toEqual(["published", "published"]);
  const { main, second } = await ownPackage(ama, event.id);
  expect(packageView(main, second).main.plan.name).toBe("Signature Luxe");
});

test("payments need the right total, a real slip, and wait one at a time", async () => {
  const event = await createEvent(ama, draft);
  expect(await status(pay(event.id, "wedding-essential", 1))).toBe(409);
  expect(await status(pay(event.id, "birthday-essential", 5000))).toBe(400);
  expect(await status(pay(event.id, "wedding-essential", 5000, false, ama, Buffer.from("<html><script>")))).toBe(400);
  expect(await status(pay(event.id, "wedding-essential", 5000, false, ama, Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)])))).toBe(413);
  expect(receiptType(Buffer.from("%PDF-1.7"))).toBe("application/pdf");
  const both = await Promise.all([status(pay(event.id, "wedding-essential", 5000)), status(pay(event.id, "wedding-essential", 5000))]);
  expect(both.sort()).toEqual([409, "ok"]);
  expect(await Order.countDocuments()).toBe(1);
  expect(await Receipt.countDocuments()).toBe(1);
  expect(await status(deleteEvent(ama, event.id))).toBe(400);
});

test("two admins cannot review the same payment differently", async () => {
  const event = await createEvent(ama, draft);
  const order = await pay(event.id, "wedding-essential", 5000);
  const results = await Promise.all([
    status(reviewOrder(admin, order.id, { decision: "approve" })),
    status(reviewOrder(admin, order.id, { decision: "reject", reason: "No" })),
  ]);
  expect(results.sort()).toEqual([409, "ok"]);
  const [order2, event2] = [await Order.findById(order.id), await Event.findById(event.id)];
  expect(event2?.status).toBe(order2?.status === "approved" ? "paid" : "rejected");
});

test("payments stay closed until the bank details are added", async () => {
  await mongoose.models.Settings.deleteMany({});
  const event = await createEvent(ama, draft);
  expect(await status(pay(event.id, "wedding-essential", 5000))).toBe(503);
});

test("sign-in, duplicate emails and hashed passwords", async () => {
  expect((await signIn({ email: "ama@example.com", password: "correct horse" })).id).toBe(ama.id);
  expect(await status(signIn({ email: "ama@example.com", password: "wrong" }))).toBe(401);
  expect(await status(signIn({ email: "nobody@example.com", password: "wrong" }))).toBe(401);
  expect(await status(account("ama@example.com"))).toBe(409);
  expect((await User.findById(ama._id))?.passwordHash).toMatch(/^\$2[aby]\$12\$/);
});

test("a reset link works once and signs out other devices", async () => {
  const forgetful = await account("forgetful@example.com");
  const { token } = (await startReset("forgetful@example.com"))!;
  expect(await ResetToken.countDocuments({ hash: token })).toBe(0); // only a hash is stored
  await finishReset({ token, password: "a new password" });
  expect(await status(finishReset({ token, password: "another one" }))).toBe(400);
  const user = await signIn({ email: "forgetful@example.com", password: "a new password" });
  expect(user.sessionVersion).toBe(forgetful.sessionVersion + 1);
  expect(await startReset("nobody@example.com")).toBeNull();
});

test("input rules", () => {
  expect(signUpSchema.parse({ name: " Ama ", email: "AMA@Example.com ", phone: "077 123 4567", password: "12345678" })).toEqual({ name: "Ama", email: "ama@example.com", phone: "94771234567", password: "12345678" });
  expect(signUpSchema.safeParse({ name: "A", email: "x", phone: "1", password: "short", role: "admin" }).success).toBe(false);
  expect(draftSchema.parse({ ...draft, extra: 1 })).toEqual(draft);
  expect(draftSchema.safeParse({ ...draft, templateId: "custom/secret" }).success).toBe(false);
  expect(draftSchema.safeParse({ ...draft, message: { $gt: "" } }).success).toBe(false);
});

test("rate limit stops after the maximum, also at the same moment", async () => {
  const tries = await Promise.all(Array.from({ length: 6 }, () => status(rateLimit("test", "me", 4, 15))));
  expect(tries.filter((t) => t === "ok")).toHaveLength(4);
  expect(tries.filter((t) => t === 429)).toHaveLength(2);
});

test("a link name is held by one invitation only, and old links keep working", async () => {
  const [mine, theirs] = [await createEvent(ama, draft), await createEvent(other, draft)];
  expect(await status(changeAddress(ama, mine.id, "ama-ravi-wedding"))).toBe(403); // not paid
  await Event.updateMany({}, { $set: { status: "paid", planId: "wedding-essential", paidAmount: 5000 } });
  await publishPackage(ama, mine.id);
  await publishPackage(other, theirs.id);
  const first = (await ownEvent(ama, mine.id)).slug!;
  expect(await status(changeAddress(other, mine.id, "ama-ravi-wedding"))).toBe(404);

  // Both ask at the same moment.
  const results = await Promise.all([status(changeAddress(ama, mine.id, "ama-ravi-wedding")), status(changeAddress(other, theirs.id, "ama-ravi-wedding"))]);
  expect(results.sort()).toEqual([409, "ok"]);
  await Event.updateMany({}, { $unset: { addresses: 1 } });
  await Event.updateOne({ _id: theirs._id }, { $set: { slug: "someone-else" } });
  await Event.updateOne({ _id: mine._id }, { $set: { slug: first } });
  await changeAddress(ama, mine.id, "ama-ravi-wedding");
  await changeAddress(ama, mine.id, "ama-and-ravi");
  for (const name of [first, "ama-ravi-wedding", "ama-and-ravi"]) {
    expect((await publishedInvitation(name))?.names).toEqual(["Ama", "Ravi"]);
    expect((await checkAddress(other, theirs.id, name)).available).toBe(false);
    expect(await status(changeAddress(other, theirs.id, name))).toBe(409);
  }
  expect((await checkAddress(other, theirs.id, "ama-ravi-wedding")).ideas).toEqual(["ama-ravi-wedding-2028", "ama-ravi-10-03-2028", "the-ama-ravi-wedding"]);
  expect(await status(changeAddress(ama, mine.id, first))).toBe("ok"); // back to an earlier one
  for (const bad of ["www", "admin", "abc", "xn--abc", "-abcd", "abcd-", "Ama-Ravi", "a.b.c.d", "a".repeat(51)]) expect(await status(changeAddress(ama, mine.id, bad)), bad).toBe(409);
});

const party = createDraft({ templateId: "birthday/sarungal", eventType: "birthday", names: ["Amaya", ""], detail: "7", date: "2028-03-10", time: "16:00", venueName: "Garden", venueAddress: "" });
test("each kind of event uses its own designs and plans", async () => {
  expect(draftSchema.safeParse(party).success).toBe(true);
  expect(draftSchema.safeParse(draft).success).toBe(true);
  for (const wrong of [{ templateId: "wedding/araliya" }, { eventType: "corporate" }, { detail: "seven" }, { detail: "1".repeat(4) }]) expect(draftSchema.safeParse({ ...party, ...wrong }).success).toBe(false);

  const event = await createEvent(ama, party);
  expect(await status(pay(event.id, "wedding-essential", 5000))).toBe(400);
  expect(await status(pay(event.id, "baby-shower-basic", 3900))).toBe(400);
  // No price is decided for a birthday gallery, so nobody pays for one.
  const order = await pay(event.id, "birthday-essential", 5000, true);
  expect(order.guestGallery).toBe(false);
  await reviewOrder(admin, order.id, { decision: "approve" });
  await publishPackage(ama, event.id);
  const live = await ownEvent(ama, event.id);
  expect(live).toMatchObject({ status: "published", planId: "birthday-essential", paidAmount: 5000 });
  expect(live.slug).toMatch(/^amaya-/);
  expect(planOptions("birthday", live.planId).map((p) => p.id)).toEqual(["birthday-essential", "birthday-complete"]);
});

test("a cheaper kind of event cannot become a wedding, and stands alone", async () => {
  const event = await createEvent(ama, party);
  expect(await status(saveDraft(ama, event.id, draft))).toBe(400);
  expect(await status(addSecond(ama, event.id, HOMECOMING))).toBe(400);
  expect(await status(savePlannerSettings(ama, event.id, { readyTasks: true }))).toBe(400);
  expect((await guestMessage(event)).message).toContain("{couple}'s birthday");
  expect((await guestRows(ama, event.id, ""))[0]).not.toContain("Side");
});

test("the chosen plan is remembered, and must fit the event and what was paid", async () => {
  const shown = async (id: string) => packageView((await ownPackage(ama, id)).main, null).main.plan.id;
  const event = await createEvent(ama, draft, "wedding-essential");
  expect(await shown(event.id)).toBe("wedding-essential");
  expect(await shown((await createEvent(ama, draft, "birthday-complete")).id)).toBe("wedding-complete");
  await choosePlan(ama, event.id, "wedding-signature-custom");
  expect(await shown(event.id)).toBe("wedding-signature-custom");
  expect(await status(choosePlan(ama, event.id, "birthday-essential"))).toBe(400);
  expect(await status(choosePlan(other, event.id, "wedding-complete"))).toBe(404);

  const order = await pay(event.id, "wedding-complete", 10000);
  expect(await status(choosePlan(ama, event.id, "wedding-essential"))).toBe(409);
  await reviewOrder(admin, order.id, { decision: "approve" });
  expect(await shown(event.id)).toBe("wedding-complete");
  expect(await status(choosePlan(ama, event.id, "wedding-essential"))).toBe(400);
  // Without a choice, a ready-made plan is shown, never a customized one.
  expect((["birthday", "corporate", "baby-shower"] as const).map((group) => currentPlan(group, {}).id)).toEqual(["birthday-essential", "corporate-basic", "baby-shower-basic"]);
});
