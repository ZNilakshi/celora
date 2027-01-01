import type { Metadata } from "next";
import { DesignPage } from "@/components/site/design-hero";
import { PlanPicker } from "@/components/site/plan-picker";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppUs } from "@/components/ui/whatsapp";
import { ALBUM_PACKAGES, formatLkr, GUEST_GALLERY_PRICE } from "@/config/plans";
import { templates } from "@/generated/templates";

export const metadata: Metadata = { title: "Plans", description: "One payment for your invitation, with no yearly or renewal fees." };

const questions = [
  ["What can I do before I pay?", "Create your invitation, change designs, add photos, music and guests, try the planning tools and preview everything. Previews carry a “Preview” mark."],
  ["What does payment unlock?", "Publishing, guest links, the QR code, WhatsApp sharing and collecting replies. These start once we approve your payment."],
  ["How do I pay?", "By bank transfer. You upload the receipt and we check it."],
  ["Can I change my plan?", "You can upgrade your plan at any time by paying the difference. Plans cannot be downgraded after payment is approved."],
  ["Is there a yearly fee?", "No. You pay once, and your invitation stays online for the lifetime of the Celora service."],
  ["Can I edit after sharing?", "Yes. Your guests keep the same link and see the new details."],
];

/** The designs in the pictures of the plans. The wedding has a light one and an evening one. */
const pick = (...ids: string[]) => ids.map((id) => templates.find((design) => design.id === id)!);
const pictures = {
  wedding: pick("wedding/araliya", "wedding/midnight"),
  birthday: pick("birthday/monara"),
  corporate: pick("corporate/meridian"),
  "baby-shower": pick("baby-shower/sihina"),
};

const part = "grid gap-x-10 gap-y-6 border-t border-violet-deep/30 pt-8 md:pt-12 lg:grid-cols-[1fr_2fr]";
const row = "flex items-baseline justify-between gap-4";
const price = "shrink-0 font-display text-2xl whitespace-nowrap md:text-3xl";

export default function PlansPage() {
  return (
    <DesignPage look="plans" name="Plans" title="One payment. No yearly fee." text="Set up and preview for free. Pay once, when you are ready to share.">
      <PlanPicker designs={pictures} />

      <section className={`mt-16 text-violet-deep md:mt-24 ${part}`}>
        <h2 className="text-3xl md:text-5xl">Add more</h2>
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h3 className={`text-2xl ${row}`}>Guest gallery <span className={price}>{formatLkr(GUEST_GALLERY_PRICE)}</span></h3>
            <p className="mt-3 text-ink-soft">Guests upload photos and videos, and you choose which ones appear on your invitation.</p>
          </div>
          <div>
            <h3 className="text-2xl">Wedding album websites</h3>
            <dl className="mt-2 divide-y divide-violet-deep/15">
              {ALBUM_PACKAGES.map((album) => <div key={album.id} className={`py-2 ${row}`}><dt>{album.photos} photos</dt><dd className={price}>{formatLkr(album.price)}</dd></div>)}
            </dl>
            <p className="mt-2 text-ink-soft">Each has an extra space for more photos, which you manage yourself.</p>
            <ButtonLink href="/albums" variant="secondary" className="mt-5">See examples</ButtonLink>
          </div>
        </div>
      </section>

      <section className={`mt-16 text-violet-deep md:mt-24 ${part}`}>
        <div><h2 className="text-3xl md:text-5xl">Common questions</h2><WhatsAppUs message="Hello Celora, I have a question about plans." className="mt-5" /></div>
        <div className="divide-y divide-violet-deep/15">
          {questions.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-display text-xl md:text-2xl [&::-webkit-details-marker]:hidden">
                {question}
                <span aria-hidden="true" className="text-2xl group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-[65ch] pb-5 text-ink">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </DesignPage>
  );
}
