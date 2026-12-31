import "server-only";
import { notFoundError } from "@/server/errors";
import { Activity, Settings, type BankDetails, type UserDoc } from "@/server/models";

const KEY = { key: "site" };

export async function getBankDetails(): Promise<BankDetails | null> {
  const settings = await Settings.findOne(KEY);
  return settings?.toObject().bank ?? null;
}

export async function saveBankDetails(admin: UserDoc, bank: BankDetails) {
  if (admin.role !== "admin") throw notFoundError();
  await Settings.updateOne(KEY, { $set: { bank } }, { upsert: true });
  await Activity.create({ actorId: admin._id, actorName: admin.name, action: "Changed the bank details" });
}
