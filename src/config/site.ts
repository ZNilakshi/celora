/** Contact details come from the environment. Empty values are hidden, never invented. */
export const site = {
  name: "WedVibe",
  company: "SKYLINE SOFTWARE",
  country: "Sri Lanka",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Set to false once SKYLINE SOFTWARE has approved the Terms, Privacy and Refund pages. */
  policiesAreDraft: true,
} as const;
