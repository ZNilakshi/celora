"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { emptySecond, readSecond, SecondFields, type Joinable } from "@/components/account/second-invitation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { coversBoth, formatLkr, GUEST_GALLERY_PRICE, PRICES_PROVISIONAL, type Plan, type PlanGroup } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import { quote, type PaidSoFar } from "@/lib/pricing";
import { shrinkPhoto } from "@/lib/shrink-photo";

type Bank = { bankName: string; branch: string; accountName: string; accountNumber: string };
const MAX_BYTES = 5 * 1024 * 1024;

/** Phone photos are often larger than 5 MB, so shrink them. The slip stays easy to read. */
async function prepare(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.size < 1_500_000) return file;
  return (await shrinkPhoto(file, 2200, "bank-slip.jpg")) ?? file; // the server still checks size and type
}

export function PayForm({ eventId, paid, bank, suggestedReference, hasSecond, secondType, joinable, group, plan }: { group: PlanGroup; plan: Plan; hasSecond: boolean; secondType: string; joinable: Joinable[]; eventId: string; paid: PaidSoFar; bank: Bank | null; suggestedReference: string }) {
  const router = useRouter();
  const planId = plan.id;
  const [gallery, setGallery] = useState(paid.guestGallery);
  const [second, setSecond] = useState(() => emptySecond(joinable));
  const [file, setFile] = useState<File | null>(null);
  const { busy, error, run } = useAction();
  const price = quote(group, paid, planId, gallery);
  const asksSecond = coversBoth(planId) && !coversBoth(paid.planId) && !hasSecond;
  const galleryIncluded = plan.guestGallery === "included" || paid.guestGallery;
  const upgrading = paid.paidAmount > 0;

  return (
    <form className="grid gap-6 grid-cols-1" onSubmit={(event) => {
      event.preventDefault();
      const reference = String(new FormData(event.currentTarget).get("reference") ?? "");
      run(async () => {
        if (!price) throw new Error("There is nothing new to pay for.");
        if (!file) throw new Error("Add a photo or PDF of your bank slip.");
        const secondInput = asksSecond ? readSecond(second, secondType) : null;
        const slip = await prepare(file);
        if (slip.size > MAX_BYTES) throw new Error("The bank slip must be 5 MB or smaller.");
        const form = new FormData();
        form.set("planId", planId);
        form.set("guestGallery", String(gallery));
        form.set("expectedAmount", String(price.amount));
        form.set("reference", reference);
        form.set("receipt", slip);
        if (secondInput) await callApi(`/api/events/${eventId}/second`, "POST", secondInput);
        try {
          await callApi(`/api/events/${eventId}/orders`, "POST", form);
        } finally {
          router.refresh();
        }
        window.scrollTo(0, 0);
      });
    }}>
      <Card>
        <h2 className="text-2xl">{upgrading && planId === paid.planId ? "Add to your plan" : upgrading ? "Your new total" : "1. Check your total"}</h2>
        {(plan.guestGallery || paid.guestGallery) && <label className="mt-4 flex min-h-11 items-center gap-3">
          <input type="checkbox" checked={galleryIncluded || gallery} disabled={galleryIncluded} onChange={(e) => setGallery(e.target.checked)} className="size-5 shrink-0 accent-violet" />
          <span>Guest gallery, {galleryIncluded ? "included" : `add ${formatLkr(GUEST_GALLERY_PRICE)}`}</span>
        </label>}
        {asksSecond && (
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-indigo/40 pt-5">
            <h3 className="text-xl">Your {secondType}</h3>
            <p>One payment covers both invitations. You can change these details later.</p>
            <SecondFields type={secondType} joinable={joinable} values={second} onChange={setSecond} canSkip />
          </div>
        )}
        <div className="mt-5 flex items-baseline justify-between gap-4 border-t border-indigo/40 pt-4">
          <span>{upgrading ? "To pay now" : "Total to pay"}</span>
          <output className="font-display text-3xl text-violet">{price ? formatLkr(price.amount) : "–"}</output>
        </div>
        {upgrading && <p className="mt-1 text-ink-soft">You already paid {formatLkr(paid.paidAmount)}, so you pay only the difference.</p>}
        {PRICES_PROVISIONAL && <p className="mt-1 text-ink-soft">Prices are still to be confirmed.</p>}
      </Card>

      {price && <><Card>
        <h2 className="text-2xl">{upgrading ? "Pay by bank transfer" : "2. Pay by bank transfer"}</h2>
        {!bank && (
          <div className="mt-4 border border-indigo bg-ivory px-4 py-3">
            <p><strong>Our bank details are not here yet.</strong> You can pay and send your slip as soon as we add them. Your invitation is saved.</p>
            {process.env.NODE_ENV === "development" && <p className="mt-2">Website owner: sign in as admin and add them at /admin/settings. This line shows only on your computer.</p>}
          </div>
        )}
        {bank && <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {([["Bank", bank.bankName], ["Branch", bank.branch], ["Account name", bank.accountName], ["Account number", bank.accountNumber], ["Write this as the reference", suggestedReference]] as const).map(([term, detail]) => (
            <div key={term}><dt className="text-ink-soft">{term}</dt><dd className="text-lg font-semibold wrap-break-word select-all">{detail}</dd></div>
          ))}
        </dl>}
      </Card>

      <Card className="grid gap-5">
        <h2 className="text-2xl">{upgrading ? "Send your bank slip" : "3. Send your bank slip"}</h2>
        <label className="grid min-h-32 place-content-center gap-1 border-2 border-dashed border-violet/50 bg-white px-4 py-6 text-center has-disabled:cursor-not-allowed has-disabled:opacity-60 has-focus-visible:outline-3 has-focus-visible:outline-indigo">
          <span className="font-semibold text-violet wrap-anywhere">{file ? file.name : "Add your bank slip"}</span>
          <span className="text-ink-soft">{!bank ? "Opens when our bank details are added" : file ? "Tap to choose a different file" : "A photo, screenshot or PDF, up to 5 MB"}</span>
          <input type="file" disabled={!bank} className="sr-only" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        <TextField label="Reference on the slip (optional)" name="reference" maxLength={80} autoComplete="off" />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy || !price || !bank}>{busy ? "Sending…" : "Send for approval"}</Button>
      </Card></>}
    </form>
  );
}
