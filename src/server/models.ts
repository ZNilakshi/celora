import "server-only";
import mongoose, { Schema, type HydratedDocument, type Model, type Types } from "mongoose";
import type { TableShape } from "@/lib/seating";
import type { AlbumSlug, AlbumStage } from "@/lib/albums";
import type { DesignStage } from "@/lib/design";
import type { Draft } from "@/lib/draft";
import type { MediaStatus } from "@/lib/gallery";
import type { GuestCategory, Side } from "@/lib/guests";
import type { ReplyAnswer } from "@/lib/invitation";
import type { CostCategory, DrinksPlan } from "@/lib/planner";
import type { EventStatus, OrderStatus } from "@/lib/status";

export type UserFields = {
  name: string; email: string; phone: string; passwordHash: string;
  role: "customer" | "admin";
  /** Goes up when the password changes, which signs out every other device. */
  sessionVersion: number;
  /** The tour was finished or skipped. */
  tourSeen: boolean;
  createdAt: Date;
};
export type EventFields = {
  ownerId: Types.ObjectId;
  draft: Draft;
  status: EventStatus;
  /** The paid plan. */
  planId?: string;
  /** The plan the customer wants to pay for next. */
  chosenPlanId?: string;
  /** The ready-made design it had before the customer's own design was approved. */
  earlierTemplateId?: string;
  guestGallery: boolean;
  /** Value of everything approved so far, so upgrades pay only the difference. */
  paidAmount: number;
  /** For the second invitation of a package: the main invitation, which holds the payment. */
  coveredBy?: Types.ObjectId;
  /** The name in the invitation's link. */
  slug?: string;
  /** Every name it has had, once the host changes it. Old links keep working. */
  addresses?: string[];
  published?: Draft;
  publishedAt?: Date;
  /** Guests see their table on their private link. */
  seatingPublished: boolean;
  /** WhatsApp message for private links. Kept on the main invitation. */
  guestMessage?: string;
  budgetTotal: number;
  drinks?: DrinksPlan;
  createdAt: Date; updatedAt: Date;
};
export type OrderFields = {
  eventId: Types.ObjectId; ownerId: Types.ObjectId;
  planId: string; guestGallery: boolean;
  /** What this payment should be, and the event's paid value once approved. */
  amount: number; totalAfter: number;
  status: OrderStatus;
  reference: string; reason?: string;
  reviewedBy?: Types.ObjectId; reviewedAt?: Date;
  createdAt: Date;
};
export type ReceiptFields = { orderId: Types.ObjectId; ownerId: Types.ObjectId; contentType: string; data: Buffer };
export type ActivityFields = { actorId: Types.ObjectId; actorName: string; action: string; orderId?: Types.ObjectId; createdAt: Date };
export type InviteFields = {
  eventId: Types.ObjectId;
  answer?: ReplyAnswer;
  attending: number; attendees: string[]; /** One for each person coming, in the same order. Empty when not chosen. */ meals?: string[]; message: string;
  repliedAt?: Date; repliedBy?: "guest" | "host";
  tableId?: Types.ObjectId;
  chairs?: number[];
};
export type GuestFields = {
  ownerId: Types.ObjectId;
  name: string; phone: string; seats: number; side: Side; category: GuestCategory; note: string;
  /** The end of the private link, with a random part nobody can guess. */
  token: string;
  /** Earlier names of the same link. They keep working until the link is switched off or replaced. */
  oldTokens?: string[];
  revoked: boolean; sent: boolean;
  /** One entry for each event the guest is invited to. */
  invites: InviteFields[];
  createdAt: Date;
};
export type TableFields = { eventId: Types.ObjectId; name: string; group: string; shape: TableShape; turned: boolean; seats: number; x: number; y: number; createdAt: Date };
/** Part of the hall that is not a table, such as the dance floor. */
export type FloorAreaFields = { eventId: Types.ObjectId; name: string; x: number; y: number; w: number; h: number };
export type TaskFields = { eventId: Types.ObjectId; title: string; done: boolean; key?: string; monthsBefore?: number; dueDate?: string };
export type CostFields = { eventId: Types.ObjectId; title: string; category: CostCategory; estimated: number; actual: number; paid: number; key?: string };
export type VendorFields = { eventId: Types.ObjectId; name: string; category: CostCategory; contact: string; phone: string; cost: number; paid: number; notes: string; role?: string };
export type MediaFields = {
  eventId: Types.ObjectId; guestId: Types.ObjectId; guestName: string;
  fileId: Types.ObjectId; kind: "image" | "video"; contentType: string; size: number;
  status: MediaStatus; createdAt: Date;
};
/** A photo, video or song the host put on the invitation. */
export type InvitationFileFields = { eventId: Types.ObjectId; fileId: Types.ObjectId; kind: "image" | "video" | "audio"; contentType: string; size: number; createdAt: Date };
/** Someone who helps the owner. Waiting until the invitation link is used. */
export type MemberFields = { ownerId: Types.ObjectId; name: string; hash?: string; expiresAt?: Date; userId?: Types.ObjectId; joinedAt?: Date; createdAt: Date };
export type SupportFields = { /** Empty when a visitor without an account asks about a design. */ userId?: Types.ObjectId; name?: string; phone?: string; topic: string; text: string; handled: boolean; createdAt: Date };
/** The progress of one customer's own design. */
export type DesignFields = {
  eventId: Types.ObjectId; ownerId: Types.ObjectId; stage: DesignStage;
  /** The custom design the customer sees. */
  templateId?: string;
  dueDate?: string;
  updates: { _id: Types.ObjectId; by: "team" | "customer"; text: string; pictureId?: Types.ObjectId; at: Date }[];
};
export type DesignPictureFields = { eventId: Types.ObjectId; ownerId: Types.ObjectId; contentType: string; data: Buffer };
/** A customer's request for a photo website, and its progress. */
export type AlbumFields = {
  ownerId: Types.ObjectId; kind: AlbumSlug; packageId: string; phone: string; stage: AlbumStage; /** A finished website somewhere else. */ websiteUrl?: string; /** The address of a finished website here: /photos/<slug>. */ slug?: string; photoCount: number;
  updates: { _id: Types.ObjectId; by: "team" | "customer"; text: string; at: Date }[]; createdAt: Date;
};
export type AlbumPhotoFields = { albumId: Types.ObjectId; ownerId: Types.ObjectId; data: Buffer; /** For lists. */ small: Buffer };
export type BankDetails = { bankName: string; branch: string; accountName: string; accountNumber: string };

const id = Schema.Types.ObjectId;
const timestamps = { timestamps: true, minimize: false } as const;

function model<T>(name: string, build: () => Schema<T>): Model<T> {
  // After changing the fields here, restart `npm run dev`. Deleting a model instead breaks pages that already use it.
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, build());
}

export const User = model<UserFields>("User", () => new Schema<UserFields>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["customer", "admin"], default: "customer" },
  sessionVersion: { type: Number, default: 1 },
  tourSeen: { type: Boolean, default: false },
}, timestamps));

export const Event = model<EventFields>("Event", () => {
  const schema = new Schema<EventFields>({
    ownerId: { type: id, required: true, index: true },
    draft: { type: Schema.Types.Mixed, required: true },
    status: { type: String, default: "draft" },
    planId: String,
    chosenPlanId: String, earlierTemplateId: String,
    guestGallery: { type: Boolean, default: false },
    paidAmount: { type: Number, default: 0 },
    coveredBy: id,
    slug: String,
    addresses: { type: [String], default: undefined },
    published: Schema.Types.Mixed,
    publishedAt: Date,
    seatingPublished: { type: Boolean, default: false },
    guestMessage: String,
    budgetTotal: { type: Number, default: 0 },
    drinks: Schema.Types.Mixed,
  }, timestamps);
  schema.index({ addresses: 1 }, { unique: true, partialFilterExpression: { addresses: { $exists: true } } });
  schema.index({ slug: 1 }, { unique: true, partialFilterExpression: { slug: { $exists: true } } });
  schema.index({ coveredBy: 1 }, { unique: true, partialFilterExpression: { coveredBy: { $exists: true } } });
  return schema;
});

export const Order = model<OrderFields>("Order", () => {
  const schema = new Schema<OrderFields>({
    eventId: { type: id, required: true },
    ownerId: { type: id, required: true, index: true },
    planId: { type: String, required: true },
    guestGallery: { type: Boolean, required: true },
    amount: { type: Number, required: true },
    totalAfter: { type: Number, required: true },
    status: { type: String, default: "submitted" },
    reference: { type: String, default: "" },
    reason: String,
    reviewedBy: id,
    reviewedAt: Date,
  }, timestamps);
  // Only one payment can wait for review per event, even if Send is tapped twice.
  schema.index({ eventId: 1 }, { unique: true, partialFilterExpression: { status: "submitted" } });
  schema.index({ status: 1, createdAt: 1 });
  return schema;
});

export const Receipt = model<ReceiptFields>("Receipt", () => new Schema<ReceiptFields>({
  orderId: { type: id, required: true, unique: true },
  ownerId: { type: id, required: true },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true },
}, timestamps));

export const Activity = model<ActivityFields>("Activity", () => new Schema<ActivityFields>({
  actorId: { type: id, required: true },
  actorName: { type: String, required: true },
  action: { type: String, required: true },
  orderId: id,
}, timestamps));

export const Settings = model<{ key: string; bank?: BankDetails }>("Settings", () => new Schema({
  key: { type: String, required: true, unique: true },
  bank: Schema.Types.Mixed,
}, timestamps));

export const ResetToken = model<{ userId: Types.ObjectId; hash: string; expiresAt: Date }>("ResetToken", () => new Schema({
  userId: { type: id, required: true },
  hash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 },
}));

export const RateLimit = model<{ key: string; count: number; expiresAt: Date }>("RateLimit", () => new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
}));

const text = { type: String, default: "" };
const money = { type: Number, default: 0 };

export const Guest = model<GuestFields>("Guest", () => {
  const schema = new Schema<GuestFields>({
    ownerId: { type: id, required: true },
    name: { type: String, required: true },
    phone: text,
    seats: { type: Number, required: true },
    side: { type: String, default: "both" },
    category: { type: String, default: "Other" },
    note: text,
    token: { type: String, required: true, unique: true },
    oldTokens: { type: [String], default: undefined, index: true },
    revoked: { type: Boolean, default: false },
    sent: { type: Boolean, default: false },
    invites: [new Schema<InviteFields>({
      eventId: { type: id, required: true }, answer: String, attending: money, attendees: [String], meals: { type: [String], default: undefined }, message: text, repliedAt: Date, repliedBy: String, tableId: id, chairs: { type: [Number], default: undefined },
    }, { _id: false })],
  }, timestamps);
  schema.index({ "invites.eventId": 1, name: 1 });
  return schema;
});

export const Table = model<TableFields>("Table", () => new Schema<TableFields>({
  eventId: { type: id, required: true, index: true }, name: { type: String, required: true }, seats: { type: Number, required: true }, x: money, y: money,
  group: text, shape: { type: String, default: "round" }, turned: { type: Boolean, default: false },
}, timestamps));
export const FloorArea = model<FloorAreaFields>("FloorArea", () => new Schema<FloorAreaFields>({
  eventId: { type: id, required: true, index: true }, name: { type: String, required: true }, x: money, y: money, w: { type: Number, required: true }, h: { type: Number, required: true },
}, timestamps));

export const Task = model<TaskFields>("Task", () => {
  const schema = new Schema<TaskFields>({ eventId: { type: id, required: true, index: true }, title: { type: String, required: true }, done: { type: Boolean, default: false }, key: String, monthsBefore: Number, dueDate: String }, timestamps);
  // A ready task is added once, even if the button is tapped twice.
  schema.index({ eventId: 1, key: 1 }, { unique: true, partialFilterExpression: { key: { $exists: true } } });
  return schema;
});

export const Cost = model<CostFields>("Cost", () => {
  const schema = new Schema<CostFields>({ eventId: { type: id, required: true, index: true }, title: { type: String, required: true }, category: { type: String, required: true }, estimated: money, actual: money, paid: money, key: String }, timestamps);
  schema.index({ eventId: 1, key: 1 }, { unique: true, partialFilterExpression: { key: { $exists: true } } });
  return schema;
});

export const Vendor = model<VendorFields>("Vendor", () => new Schema<VendorFields>({
  eventId: { type: id, required: true, index: true }, name: { type: String, required: true }, category: { type: String, required: true }, contact: text, phone: text, cost: money, paid: money, notes: text, role: String,
}, timestamps));

export const Media = model<MediaFields>("Media", () => {
  const schema = new Schema<MediaFields>({
    eventId: { type: id, required: true }, guestId: { type: id, required: true, index: true }, guestName: { type: String, required: true },
    fileId: { type: id, required: true }, kind: { type: String, required: true }, contentType: { type: String, required: true }, size: { type: Number, required: true },
    status: { type: String, default: "pending" },
  }, timestamps);
  schema.index({ eventId: 1, status: 1, createdAt: -1 });
  return schema;
});

export const InvitationFile = model<InvitationFileFields>("InvitationFile", () => new Schema<InvitationFileFields>({
  eventId: { type: id, required: true, index: true }, fileId: { type: id, required: true }, kind: { type: String, required: true }, contentType: { type: String, required: true }, size: { type: Number, required: true },
}, timestamps));

export const Member = model<MemberFields>("Member", () => {
  const schema = new Schema<MemberFields>({ ownerId: { type: id, required: true, index: true }, name: { type: String, required: true }, hash: String, expiresAt: Date, userId: id, joinedAt: Date }, timestamps);
  schema.index({ hash: 1 }, { unique: true, partialFilterExpression: { hash: { $exists: true } } });
  schema.index({ userId: 1, ownerId: 1 }, { unique: true, partialFilterExpression: { userId: { $exists: true } } });
  return schema;
});

export const Support = model<SupportFields>("Support", () => new Schema<SupportFields>({
  userId: id, name: String, phone: String, topic: { type: String, required: true }, text: { type: String, required: true }, handled: { type: Boolean, default: false },
}, timestamps));

export const Design = model<DesignFields>("Design", () => new Schema<DesignFields>({
  eventId: { type: id, required: true, unique: true }, ownerId: { type: id, required: true, index: true }, stage: { type: String, required: true }, templateId: String, dueDate: String,
  updates: [{ by: { type: String, required: true }, text: { type: String, required: true }, pictureId: id, at: { type: Date, required: true } }],
}, timestamps));
export const DesignPicture = model<DesignPictureFields>("DesignPicture", () => new Schema<DesignPictureFields>({
  eventId: { type: id, required: true, index: true }, ownerId: { type: id, required: true }, contentType: { type: String, required: true }, data: { type: Buffer, required: true },
}, timestamps));
export const Album = model<AlbumFields>("Album", () => new Schema<AlbumFields>({
  ownerId: { type: id, required: true, index: true }, kind: { type: String, required: true }, packageId: { type: String, required: true }, phone: { type: String, required: true },
  stage: { type: String, required: true }, websiteUrl: String, slug: { type: String, unique: true, sparse: true }, photoCount: { type: Number, default: 0 },
  updates: [{ by: { type: String, required: true }, text: { type: String, required: true }, at: { type: Date, required: true } }],
}, timestamps));
export const AlbumPhoto = model<AlbumPhotoFields>("AlbumPhoto", () => new Schema<AlbumPhotoFields>({
  albumId: { type: id, required: true, index: true }, ownerId: { type: id, required: true }, data: { type: Buffer, required: true }, small: { type: Buffer, required: true },
}, timestamps));

export const MODELS = [User, Event, Order, Receipt, Activity, Settings, ResetToken, RateLimit, Guest, Table, FloorArea, Task, Cost, Vendor, Media, InvitationFile, Member, Support, Design, DesignPicture, Album, AlbumPhoto] as unknown as Model<unknown>[];
export type UserDoc = HydratedDocument<UserFields>;
export type EventDoc = HydratedDocument<EventFields>;
export type OrderDoc = HydratedDocument<OrderFields>;
export type GuestDoc = HydratedDocument<GuestFields>;
export type AlbumDoc = HydratedDocument<AlbumFields>;
export type DesignDoc = HydratedDocument<DesignFields>;
export type MediaDoc = HydratedDocument<MediaFields>;
