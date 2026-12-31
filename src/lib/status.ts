export type EventStatus = "draft" | "payment_submitted" | "rejected" | "paid" | "published";
export type OrderStatus = "submitted" | "approved" | "rejected";

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  draft: "Draft",
  payment_submitted: "Payment being checked",
  rejected: "Payment not accepted",
  paid: "Paid, ready to publish",
  published: "Published",
};
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  submitted: "Waiting for review",
  approved: "Approved",
  rejected: "Rejected",
};
