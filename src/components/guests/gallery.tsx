"use client";

import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import type { MediaStatus, MediaView } from "@/lib/gallery";

const PAGE = 24;
const LABELS: Record<MediaStatus, string> = { pending: "To check", approved: "Showing", hidden: "Hidden" };

export function Gallery({ eventId, files }: { eventId: string; files: MediaView[] }) {
  const count = (status: MediaStatus) => files.filter((file) => file.status === status).length;
  const [status, setStatus] = useState<MediaStatus>(count("pending") ? "pending" : "approved");
  const [shown, setShown] = useState(PAGE);
  const visible = files.filter((file) => file.status === status);
  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChipGroup<MediaStatus> label="Show" value={status} onChange={(value) => { setStatus(value); setShown(PAGE); }} options={(["pending", "approved", "hidden"] as const).map((value) => ({ value, label: `${LABELS[value]} ${count(value)}` }))} />
        {count("pending") + count("approved") > 0 && <a href={`/api/events/${eventId}/photos`} download className={buttonClass("secondary")}>Download all</a>}
      </div>
      {visible.length === 0 && <p>{status === "pending" ? "Nothing is waiting for you." : "Nothing here yet."}</p>}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.slice(0, shown).map((file) => <Item key={file.id} file={file} />)}</ul>
      {visible.length > shown && <Button variant="secondary" onClick={() => setShown(shown + PAGE)}>Show more</Button>}
    </div>
  );
}

function Item({ file }: { file: MediaView }) {
  const { busy, error, save } = useSave();
  const url = `/api/photos/${file.id}`;
  const what = `${file.kind === "video" ? "video" : "photo"} from ${file.guestName}`;
  const set = (status: "approved" | "hidden") => save(() => callApi(url, "PUT", { status }));
  return (
    <li className="grid min-w-0 grid-cols-1 content-start gap-3 overflow-hidden border border-line bg-paper pb-4">
      {file.kind === "video"
        ? <video src={url} controls preload="metadata" playsInline aria-label={what} className="aspect-4/3 w-full bg-black object-contain" />
        // eslint-disable-next-line @next/next/no-img-element -- private files must not pass through the shared image cache
        : <a href={url} target="_blank" rel="noopener"><img src={url} alt={what} loading="lazy" className="aspect-4/3 w-full bg-line/40 object-contain" /></a>}
      <p className="px-4 wrap-anywhere">{file.guestName}</p>
      <div className="flex flex-wrap gap-2 px-4">
        {file.status !== "approved" && <Button disabled={busy} aria-label={`Show the ${what}`} onClick={() => set("approved")}>Show</Button>}
        {file.status !== "hidden" && <Button variant="secondary" disabled={busy} aria-label={`Hide the ${what}`} onClick={() => set("hidden")}>Hide</Button>}
        <a href={`${url}?download=1`} download aria-label={`Download the ${what}`} className={buttonClass("quiet")}>Download</a>
        {file.status === "hidden" && <Button variant="quiet" className="text-danger" disabled={busy} aria-label={`Delete the ${what}`} onClick={() => { if (window.confirm(`Delete this ${what}? This cannot be undone.`)) save(() => callApi(url, "DELETE")); }}>Delete</Button>}
      </div>
      <div className="px-4 empty:hidden"><ErrorText>{error}</ErrorText></div>
    </li>
  );
}
