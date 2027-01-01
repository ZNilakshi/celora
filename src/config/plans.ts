/** The only place prices live. All amounts are in LKR. */

/** Set to false once SKYLINE SOFTWARE has confirmed every price. */
export const PRICES_PROVISIONAL = true;

export const PLAN_GROUPS = ["wedding", "birthday", "corporate", "baby-shower"] as const;
export type PlanGroup = (typeof PLAN_GROUPS)[number];

export const PLAN_GROUP_LABELS: Record<PlanGroup, string> = {
  wedding: "Wedding and homecoming",
  birthday: "Birthday",
  corporate: "Corporate",
  "baby-shower": "Baby shower",
};

export type Plan = {
  id: string;
  group: PlanGroup;
  name: string;
  price: number;
  popular?: boolean;
  bestFor?: string;
  whatYouGet: string;
  /** 2 means one payment covers the wedding and the homecoming. Left out means 1. */
  invitations?: 2;
  design?: string;
  /** Our team makes this for each customer, after talking about their idea. */
  customDesign?: true;
  /** No longer sold. Kept so that it still works for customers who have paid for it. */
  retired?: true;
  /** "addon" costs GUEST_GALLERY_PRICE; "included" is free; undefined is not decided. */
  guestGallery?: "addon" | "included";
};

export const GUEST_GALLERY_PRICE = 2_000;

export const PLANS: readonly Plan[] = [
  { id: "wedding-essential", group: "wedding", name: "Essential", price: 5_000, bestFor: "One event", whatYouGet: "1 invitation website", design: "Ready-made template", guestGallery: "addon" },
  { id: "wedding-complete", group: "wedding", invitations: 2, name: "Complete", price: 10_000, popular: true, bestFor: "Wedding and homecoming", whatYouGet: "2 invitation websites", design: "Ready-made template", guestGallery: "addon" },
  { id: "wedding-signature-custom", group: "wedding", invitations: 2, customDesign: true, name: "Signature Custom", price: 20_000, bestFor: "A design of your own", whatYouGet: "Designed for you by our team", design: "Made for you", guestGallery: "included" },
  { id: "wedding-signature-luxe", retired: true, group: "wedding", invitations: 2, customDesign: true, name: "Signature Luxe", price: 100_000, bestFor: "Couples who want it all handled", whatYouGet: "Your whole wedding, handled for you", design: "Made for you", guestGallery: "included" },
  { id: "birthday-essential", group: "birthday", name: "Essential", price: 5_000, bestFor: "One event", whatYouGet: "1 invitation website" },
  { id: "birthday-complete", group: "birthday", customDesign: true, name: "Complete", price: 10_000, popular: true, bestFor: "A big event", whatYouGet: "A customised invitation website" },
  { id: "corporate-basic", group: "corporate", name: "Corporate Basic", price: 15_000, whatYouGet: "Company logo and colours, private guest links, table seating and guest list export" },
  { id: "corporate-business", group: "corporate", customDesign: true, name: "Business", price: 35_000, whatYouGet: "A branded design made for you" },
  { id: "baby-shower-basic", group: "baby-shower", name: "Basic", price: 3_900, whatYouGet: "Details to be confirmed" },
  { id: "baby-shower-plus", group: "baby-shower", customDesign: true, name: "Plus", price: 6_900, whatYouGet: "Private guest links and a photo album" },
];

export const ALBUM_PACKAGES = [
  { id: "album-25", photos: 25, price: 25_000 },
  { id: "album-50", photos: 50, price: 35_000 },
] as const;

/** The plans on sale for this kind of event. */
export function plansFor(group: PlanGroup) {
  return PLANS.filter((plan) => plan.group === group && !plan.retired);
}

export const CUSTOM_DESIGN_PLANS = PLANS.filter((plan) => plan.customDesign);
/** The name on its own is not clear outside its group: "Birthday Complete". */
export const fullPlanName = (plan: Plan) => (plan.group === "wedding" ? plan.name : `${PLAN_GROUP_LABELS[plan.group]} ${plan.name}`);
export const hasCustomDesign = (planId?: string) => CUSTOM_DESIGN_PLANS.some((plan) => plan.id === planId);

/** Whether this kind of event can have a guest gallery. */
export const offersGallery = (group: PlanGroup) => plansFor(group).some((plan) => plan.guestGallery);

/** Whether one payment covers both the wedding and the homecoming. */
export const coversBoth = (planId?: string) => PLANS.find((plan) => plan.id === planId)?.invitations === 2;

/** A customized plan with 2 invitations: the wedding and the homecoming each get their own design. */
export const hasTwoDesigns = (planId?: string) => hasCustomDesign(planId) && coversBoth(planId);

/** What the payment is for, in short lines. `type` is the event it is for, such as "birthday". */
export function planItems(plan: Plan, type: string): string[] {
  return [
    ...(hasTwoDesigns(plan.id)
      ? ["A new design for your wedding, made only for you", "A different design for your homecoming, made only for you"]
      : [plan.customDesign ? "A new design, made only for you by our team" : "A ready-made design from our gallery"]),
    ...(plan.invitations === 2 ? ["Wedding website", "Homecoming website"] : [`1 website, for your ${type}`]),
    ...(plan.guestGallery === "included" ? ["Guest gallery, free"] : []),
  ];
}

export function formatLkr(amount: number) {
  return `Rs. ${amount.toLocaleString("en-US")}`;
}
