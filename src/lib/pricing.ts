import { GUEST_GALLERY_PRICE, PLANS, plansFor, type Plan, type PlanGroup } from "@/config/plans";

export type PaidSoFar = { planId?: string; guestGallery: boolean; paidAmount: number };

/** What the customer owes for a choice, or null when the choice is not allowed. */
export function quote(group: PlanGroup, paid: PaidSoFar, planId: string, wantsGallery: boolean) {
  const plan = PLANS.find((p) => p.id === planId && p.group === group);
  if (!plan || (plan.retired && plan.id !== paid.planId)) return null;
  const current = paid.planId ? PLANS.find((p) => p.id === paid.planId) : undefined;
  if (current && plan.price < current.price) return null; // plans never go down
  const included = plan.guestGallery === "included";
  // Plans without a decided gallery price cannot add it yet.
  const guestGallery = included || paid.guestGallery || (wantsGallery && plan.guestGallery === "addon");
  const total = plan.price + (guestGallery && !included ? GUEST_GALLERY_PRICE : 0);
  const amount = total - paid.paidAmount;
  if (amount <= 0) return null; // nothing new to buy
  return { plan, guestGallery, total, amount };
}

/** Before paying: every plan. Afterwards: the paid plan and higher ones. */
export function planOptions(group: PlanGroup, paidPlanId?: string): Plan[] {
  const paid = PLANS.find((plan) => plan.id === paidPlanId);
  return [...plansFor(group), ...(paid?.retired ? [paid] : [])].filter((plan) => !paid || plan.price >= paid.price);
}

/** The plan to show: the customer's choice, or else the paid plan, or else the popular ready-made one. */
export function currentPlan(group: PlanGroup, { planId, chosenPlanId }: { planId?: string; chosenPlanId?: string }): Plan {
  const options = planOptions(group, planId);
  const chosen = options.find((plan) => plan.id === chosenPlanId);
  // They chose a customized plan that is no longer sold, so they get the one that is.
  const instead = !chosen && PLANS.find((plan) => plan.id === chosenPlanId)?.retired ? options.find((plan) => plan.customDesign) : undefined;
  const ready = options.filter((plan) => !plan.customDesign);
  return chosen ?? instead ?? options.find((plan) => plan.id === planId) ?? ready.find((plan) => plan.popular) ?? ready[0] ?? options[0];
}
