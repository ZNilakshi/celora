"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_VIDEO_BYTES, type MediaView } from "@/lib/gallery";
import type { Labels } from "@/lib/labels";
import { shrinkPhoto } from "@/lib/shrink-photo";

export type GuestPhoto = MediaView & { mine: boolean };
const PAGE = 8;

/** Photos are made smaller on the phone first, to save the guest's mobile data. */
export function GuestPhotos({ token, eventId, files, labels }: { token: string; eventId: string; files: GuestPhoto[]; labels: Labels }) {
  const router = useRouter();
  const [progress, setProgress] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [shown, setShown] = useState(PAGE);

  async function send(chosen: File[]) {
    const failed: string[] = [];
    let count = 0;
    setSent(false);
    setProblems([]);
    for (const [index, original] of chosen.entries()) {
      setProgress(`${labels.sendingPhotos} ${index + 1}/${chosen.length}…`);
      const isVideo = original.type.startsWith("video/");
      const file = isVideo ? original : await shrinkPhoto(original, 1600, "photo.jpg");
      if (!file) { failed.push(`${original.name} ${labels.notPhoto}`); continue; }
      if (isVideo && file.size > MAX_VIDEO_BYTES) { failed.push(`${original.name} ${labels.tooBig}`); continue; }
      try {
        const response = await fetch(`/api/i/${token}/photos?event=${eventId}`, { method: "POST", body: file });
        if (response.ok) count += 1;
        else failed.push(`${original.name}: ${(await response.json().catch(() => null))?.error ?? labels.failed}`);
      } catch {
        failed.push(`${original.name}: ${labels.failed}`);
      }
    }
    setProgress(null);
    setProblems(failed);
    setSent(count > 0);
    router.refresh();
  }

  return (
    <>
      <p>{labels.photosNote}</p>
      <label className={`inline-flex min-h-12 items-center rounded-(--inv-radius) bg-(--inv-button) px-6 font-semibold text-(--inv-button-ink) has-focus-visible:outline-3 has-focus-visible:outline-offset-2 ${progress ? "opacity-60" : ""}`}>
        {progress ?? labels.addPhotos}
        <input type="file" multiple disabled={progress !== null} accept="image/*,video/mp4,video/quicktime,video/webm" className="sr-only" onChange={(event) => {
          const chosen = [...(event.target.files ?? [])];
          event.target.value = "";
          if (chosen.length) send(chosen);
        }} />
      </label>
      <p role="status" className="empty:hidden">{sent && labels.photosThanks}</p>
      {problems.length > 0 && <ul role="alert" className="wrap-anywhere text-[#9b2c2c]">{problems.map((problem, i) => <li key={i}>{problem}</li>)}</ul>}
      {files.length > 0 && (
        <ul className="mt-3 grid w-full grid-cols-2 gap-2">
          {files.slice(0, shown).map((file) => {
            const src = `/api/photos/${file.id}?guest=${token}`;
            return (
              <li key={file.id} className="min-w-0">
                {file.kind === "video"
                  ? <video src={src} controls preload="none" playsInline aria-label={`${labels.photoBy} ${file.guestName}`} className="aspect-square w-full bg-black object-contain" />
                  // eslint-disable-next-line @next/next/no-img-element -- private files are already small and must not pass through the shared image cache
                  : <a href={src} target="_blank" rel="noopener"><img src={src} alt={`${labels.photoBy} ${file.guestName}`} loading="lazy" className="aspect-square w-full object-cover" /></a>}
                {file.mine && file.status !== "approved" && <p className="text-sm">{labels.waiting}</p>}
              </li>
            );
          })}
        </ul>
      )}
      {files.length > shown && <button type="button" onClick={() => setShown(shown + PAGE)} className="min-h-11 underline underline-offset-4">{labels.showMore}</button>}
    </>
  );
}
