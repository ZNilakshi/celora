/** Contact details can come from the environment. The WhatsApp number is the one the owner gave. Empty values are hidden, never invented. */
export const site = {
  name: "Celora",
  company: "SKYLINE SOFTWARE",
  country: "Sri Lanka",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "94786820343").replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  /** Set to false once SKYLINE SOFTWARE has approved the Terms, Privacy and Refund pages. */
  policiesAreDraft: true,
} as const;
