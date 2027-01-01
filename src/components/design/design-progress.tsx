"use client";

import { DesignFrame } from "@/components/design/design-frame";
import { useFreshReplies } from "@/components/guests/reply-details";
import { DESIGN_STEPS, STAGE_NEWS, stepOf, type DesignStage, type DesignUpdate, type DesignView } from "@/lib/design";
import { formatDate } from "@/lib/invitation";

export function UpdatePicture({ update, className }: { update: DesignUpdate; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- private file, must not go through the image cache
  return update.pictureId ? <img src={`/api/designs/pictures/${update.pictureId}`} alt="Progress picture of the design" loading="lazy" className={className} /> : null;
}

/** Idea, Design, Check, Done. The page looks for news by itself. */
export function DesignSteps({ stage }: { stage: DesignStage }) {
  useFreshReplies();
  const step = stepOf(stage);
  return (
    <ol className="grid w-full grid-cols-4 gap-2 text-left" aria-label="Design progress">
      {DESIGN_STEPS.map((label, i) => (
        <li key={label} aria-current={i + 1 === step ? "step" : undefined} className={`border-t-4 pt-2 text-sm leading-snug ${i < step ? "border-[#ecc54e] font-semibold" : "border-line text-ink-soft"}`}>{label}</li>
      ))}
    </ol>
  );
}

/** The steps, the latest news and the latest preview of a custom design. */
export function DesignProgress({ design }: { design: DesignView }) {
  const news = design.updates.find((update) => update.by === "team");
  const picture = design.updates.find((update) => update.by === "team" && update.pictureId);
  return (
    <div className="grid grid-cols-1 gap-4">
      <DesignSteps stage={design.stage} />
      <p>{STAGE_NEWS[design.stage]}</p>
      {design.dueDate && design.stage !== "approved" && <p>Ready by {formatDate(design.dueDate, "en", { day: "numeric", month: "long", year: "numeric" })}</p>}
      {news && <p className="bg-mist p-4 wrap-anywhere whitespace-pre-line"><span className="block font-semibold">From our team, {formatDate(news.at, "en", { day: "numeric", month: "long" })}</span>{news.text}</p>}
      {design.hasPreview ? <DesignFrame eventId={design.eventId} version={design.updates[0]?.id ?? ""} /> : picture && <UpdatePicture update={picture} className="max-h-96 max-w-full justify-self-start border border-line" />}
    </div>
  );
}
