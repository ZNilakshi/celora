"use client";

import { useState } from "react";
import { ChatList } from "@/components/design/chat-list";
import { Button } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { CloseIcon } from "@/components/ui/icons";
import { ErrorText, useSave } from "@/components/ui/submit";
import { ALBUM_STAGE_LABELS, ALBUM_STAGES, type AlbumMessage, type AlbumStage } from "@/lib/albums";
import { callApi } from "@/lib/api-client";
import { shrinkPhoto } from "@/lib/shrink-photo";

const tile = "aspect-square w-full bg-line/40 object-cover";

/** The customer's photos for the website. */
export function AlbumPhotos({ albumId, photos, max, locked }: { albumId: string; photos: string[]; max: number; /** The website is live. */ locked: boolean }) {
  const { busy, error, save } = useSave();
  const [progress, setProgress] = useState("");
  const left = max - photos.length;
  const add = (files: File[]) => save(async () => {
    try {
      for (const [i, file] of files.slice(0, left).entries()) {
        setProgress(`Adding photo ${i + 1} of ${Math.min(files.length, left)}…`);
        const [photo, small] = [await shrinkPhoto(file, 2400, "photo.jpg"), await shrinkPhoto(file, 800, "small.jpg")];
        if (!photo || !small) throw new Error(`"${file.name}" could not be read. The photos before it are saved.`);
        const body = new FormData();
        body.set("photo", photo);
        body.set("small", small);
        await callApi(`/api/albums/${albumId}/photos`, "POST", body);
      }
      if (files.length > left) throw new Error(`Your website has space for ${max} photos, so ${files.length - left} were not added.`);
    } finally {
      setProgress("");
    }
  });
  // Photos saved before a problem still appear.
  const refreshAfter = (files: File[]) => add(files).finally(() => save(async () => {}));
  return (
    <div className="grid grid-cols-1 gap-4">
      <p>{photos.length} of {max} photos added</p>
      {photos.length > 0 && (
        <ul aria-label="Your photos" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((id, i) => (
            <li key={id} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- private file, must not go through the image cache */}
              <img src={`/api/albums/photos/${id}?small`} alt={`Photo ${i + 1}`} loading="lazy" className={tile} />
              {!locked && <button type="button" disabled={busy} aria-label={`Remove photo ${i + 1}`} onClick={() => { if (window.confirm("Remove this photo?")) save(() => callApi(`/api/albums/photos/${id}`, "DELETE")); }} className="absolute top-1 right-1 grid size-11 place-items-center bg-white/90 text-ink"><CloseIcon /></button>}
            </li>
          ))}
        </ul>
      )}
      {!locked && left > 0 && (
        <label className={`inline-flex min-h-12 items-center justify-self-start bg-violet px-6 py-2.5 font-semibold text-ivory has-focus-visible:outline-3 has-focus-visible:outline-indigo ${busy ? "opacity-60" : "cursor-pointer"}`}>
          {progress || "Add photos"}
          <input type="file" multiple disabled={busy} accept="image/jpeg,image/png,image/webp" className="sr-only" onClick={(event) => { event.currentTarget.value = ""; }} onChange={(event) => { const files = [...(event.target.files ?? [])]; if (files.length) refreshAfter(files); }} />
        </label>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function AlbumChat({ albumId, updates }: { albumId: string; updates: AlbumMessage[] }) {
  const [text, setText] = useState("");
  const { busy, error, save } = useSave();
  return (
    <div className="grid grid-cols-1 gap-5">
      <ChatList updates={updates} />
      <form noValidate className="grid grid-cols-1 justify-items-start gap-3 border-t border-line pt-5" onSubmit={(event) => { event.preventDefault(); save(() => callApi(`/api/albums/${albumId}`, "POST", { text }), () => setText("")); }}>
        <div className="w-full"><TextArea label="Write a message" rows={3} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} /></div>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy || !text.trim()}>{busy ? "Sending…" : "Send message"}</Button>
      </form>
    </div>
  );
}

/** For the team: the next step, a message, and the finished website's address. */
export function AlbumUpdateForm({ albumId, stage, websiteUrl, address }: { albumId: string; stage: AlbumStage; websiteUrl?: string; /** Only when its folder is ready to publish here. */ address?: string }) {
  const [text, setText] = useState("");
  const [progress, setProgress] = useState<AlbumStage>(stage === "new" ? "contacted" : stage);
  const [sent, setSent] = useState(false);
  const { busy, error, save } = useSave();
  return (
    <form noValidate className="grid grid-cols-1 gap-4" onChange={() => setSent(false)} onSubmit={(event) => {
      event.preventDefault();
      const input = Object.fromEntries(new FormData(event.currentTarget));
      save(() => callApi(`/api/admin/albums/${albumId}`, "POST", input), () => { setText(""); setSent(true); });
    }}>
      <SelectField label="Progress" name="stage" value={progress} onChange={(event) => setProgress(event.target.value as AlbumStage)} options={ALBUM_STAGES.map((item) => [item, ALBUM_STAGE_LABELS[item]] as const)} />
      {progress === "published" && address !== undefined && <TextField label="Website address" name="address" maxLength={50} autoComplete="off" hint={`Small letters, numbers and dashes. It opens at /photos/…${stage === "published" ? " Links you already shared stop working if you change it." : ""}`} defaultValue={address} />}
      {progress === "published" && address === undefined && <TextField label="Address of the finished website" hint="Only if you made it somewhere else. To make it here, use the command first." name="websiteUrl" type="url" maxLength={300} placeholder="https://" defaultValue={websiteUrl} />}
      <TextArea label="Message to the customer" name="text" rows={4} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
      <ErrorText>{error}</ErrorText>
      <Button type="submit" className="justify-self-start" disabled={busy}>{busy ? "Sending…" : "Send update"}</Button>
      <p role="status" className="empty:hidden">{sent && "Sent. The customer sees it on their dashboard."}</p>
    </form>
  );
}
