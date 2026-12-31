import "server-only";

export const appUrl = () => process.env.APP_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:3000");
const resendReady = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM && appUrl());

/** On a developer's computer, emails are printed in the terminal instead. */
export const canSendEmail = () => resendReady() || process.env.NODE_ENV !== "production";

export async function sendEmail(to: string, subject: string, text: string) {
  if (!resendReady()) {
    if (process.env.NODE_ENV !== "production") console.log(`\n--- Email (not sent, development only)\nTo: ${to}\nSubject: ${subject}\n${text}\n---\n`);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) console.error(`Email "${subject}" failed with status ${response.status}`);
}
