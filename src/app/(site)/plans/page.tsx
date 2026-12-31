import type { Metadata } from "next";
import { PlanPicker } from "@/components/site/plan-picker";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ALBUM_PACKAGES, formatLkr, GUEST_GALLERY_PRICE } from "@/config/plans";

export const metadata: Metadata = { title: "Plans", description: "One payment for your invitation, with no yearly or renewal fees." };

const questions = [
  ["What can I do before I pay?", "Create your invitation, change designs, add photos, music and guests, try the planning tools and preview everything. Previews carry a “Preview” mark."],
  ["What does payment unlock?", "Publishing, guest links, the QR code, WhatsApp sharing and collecting replies. These start once we approve your payment."],
  ["How do I pay?", "By bank transfer. You upload the receipt and we check it."],
  ["Can I change my plan?", "You can upgrade your plan at any time by paying the difference. Plans cannot be downgraded after payment is approved."],
  ["Is there a yearly fee?", "No. You pay once, and your invitation stays online for the lifetime of the WedVibe service."],
  ["Can I edit after sharing?", "Yes. Your guests keep the same link and see the new details."],
];

export default function PlansPage() {
  return (
    <div className="page-width py-10 md:py-16">
      <h1 className="text-4xl md:text-6xl">Plans</h1>
      <p className="mt-3 mb-7 max-w-[60ch]">Set up and preview for free. Pay once, when you are ready to share.</p>
      <PlanPicker />

      <div className="mt-14 grid gap-5 md:grid-cols-2">
        <Card>
          <h2 className="text-2xl">Guest gallery add-on</h2>
          <p className="mt-2 font-display text-2xl text-violet">{formatLkr(GUEST_GALLERY_PRICE)}</p>
          <p className="mt-2">Guests upload photos and videos, and you choose which ones appear on your invitation.</p>
        </Card>
        <Card>
          <h2 className="text-2xl">Wedding album websites</h2>
          <dl className="mt-2 divide-y divide-line">
            {ALBUM_PACKAGES.map((album) => (
              <div key={album.id} className="flex justify-between gap-4 py-2">
                <dt>{album.photos} photos</dt>
                <dd className="font-display text-xl text-violet">{formatLkr(album.price)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2">Each has an extra space for more photos, which you manage yourself.</p>
          <ButtonLink href="/albums" variant="secondary" className="mt-4">See examples</ButtonLink>
        </Card>
      </div>

      <section className="mt-14 max-w-3xl">
        <h2 className="text-3xl md:text-4xl">Common questions</h2>
        <div className="mt-5 divide-y divide-line border-y border-line">
          {questions.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="text-2xl font-normal text-indigo group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[65ch] pb-4">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
