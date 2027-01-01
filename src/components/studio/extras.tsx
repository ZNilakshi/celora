"use client";

import { useState, type ReactNode } from "react";
import { Section } from "@/components/studio/section";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextArea, TextField } from "@/components/ui/field";
import { CloseIcon } from "@/components/ui/icons";
import { DRESS_COLOURS } from "@/lib/clothes";
import { cleanList, type Draft } from "@/lib/draft";
import { fileUrl, MAX_GALLERY, MAX_MUSIC_BYTES, MELODY, type DraftFile } from "@/lib/invitation-files";
import { MAX_VIDEO_BYTES } from "@/lib/gallery";
import { shrinkPhoto } from "@/lib/shrink-photo";

/** Gets the newest draft, because files arrive while the host keeps typing. */
type Change = (changes: Partial<Draft> | ((now: Draft) => Partial<Draft>)) => void;
type Props = { eventId: string; draft: Draft; change: Change };

function Pick({ label, accept, multiple, busy, onFiles }: { label: string; accept: string; multiple?: boolean; busy: string | null; onFiles: (files: File[]) => void }) {
  return (
    <label className={`inline-flex min-h-12 cursor-pointer items-center justify-self-start rounded-full border border-violet px-6 font-semibold text-violet hover:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-indigo ${busy ? "opacity-60" : ""}`}>
      {busy ?? label}
      <input type="file" accept={accept} multiple={multiple} disabled={busy !== null} className="sr-only" onChange={(event) => {
        const files = [...(event.target.files ?? [])];
        event.target.value = "";
        if (files.length) onFiles(files);
      }} />
    </label>
  );
}

function useUpload(eventId: string) {
  const [busy, setBusy] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  async function upload(files: File[], use: "picture" | "music", done: (file: DraftFile) => void) {
    const failed: string[] = [];
    setProblems([]);
    for (const [i, original] of files.entries()) {
      setBusy(files.length > 1 ? `Adding ${i + 1} of ${files.length}…` : "Adding…");
      const ready = use === "music" || original.type.startsWith("video/") ? original : await shrinkPhoto(original, 1600, "photo.jpg");
      const limit = use === "music" ? MAX_MUSIC_BYTES : MAX_VIDEO_BYTES;
      if (!ready) { failed.push(`${original.name} could not be read. Choose a photo or video.`); continue; }
      if (ready.size > limit) { failed.push(`${original.name} is too large. It can be up to ${limit / 1024 / 1024} MB.`); continue; }
      try {
        const response = await fetch(`/api/events/${eventId}/files?use=${use}`, { method: "POST", body: ready });
        const answer = await response.json().catch(() => null);
        if (response.ok) done(answer);
        else failed.push(`${original.name}: ${answer?.error ?? "It was not added. Please try again."}`);
      } catch {
        failed.push(`${original.name}: It was not added. Check your connection and try again.`);
      }
    }
    setBusy(null);
    setProblems(failed);
  }
  return { busy, upload, problems: problems.length > 0 && <ul role="alert" className="wrap-anywhere text-danger">{problems.map((problem, i) => <li key={i}>{problem}</li>)}</ul> };
}

const Remove = ({ label, onClick }: { label: string; onClick: () => void }) => <button type="button" aria-label={label} onClick={onClick} className="absolute top-1 right-1 grid size-11 place-items-center rounded-full bg-white/90 text-ink hover:bg-white"><CloseIcon /></button>;
const Part = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => <div role="group" aria-label={title} className="grid gap-3"><div><p className="font-semibold">{title}</p>{hint && <p className="text-ink-soft">{hint}</p>}</div>{children}</div>;

export function PhotosAndStory({ eventId, draft, change }: Props) {
  const cover = useUpload(eventId), more = useUpload(eventId);
  const gallery = draft.gallery ?? [];
  const room = MAX_GALLERY - gallery.length;
  return (
    <Section title="Photos and story" summary={[draft.cover && "Main photo", gallery.length && `${gallery.length} in the gallery`, draft.story && "Our story"].filter(Boolean).join(", ") || "Nothing added yet"}>
      <Part title="Main photo" hint="It stands under the names. A tall photo looks best.">
        {/* eslint-disable-next-line @next/next/no-img-element -- a private file */}
        {draft.cover && <div className="relative w-40"><img src={fileUrl(draft.cover)} alt="Main photo" className="aspect-4/5 w-full object-cover" /><Remove label="Remove the main photo" onClick={() => change({ cover: undefined })} /></div>}
        <Pick label={draft.cover ? "Change the main photo" : "Add the main photo"} accept="image/*" busy={cover.busy} onFiles={([file]) => cover.upload([file], "picture", ({ id, kind }) => kind === "image" && change({ cover: id }))} />
        {cover.problems}
      </Part>
      <Part title="Gallery" hint={`Up to ${MAX_GALLERY} photos or videos.`}>
        {gallery.length > 0 && (
          <ul aria-label="Gallery" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {gallery.map(({ id, kind }, i) => (
              <li key={id} className="relative">
                {kind === "video"
                  ? <video src={fileUrl(id)} preload="metadata" muted playsInline aria-label={`Video ${i + 1}`} className="aspect-square w-full bg-black object-cover" />
                  // eslint-disable-next-line @next/next/no-img-element -- a private file
                  : <img src={fileUrl(id)} alt={`Photo ${i + 1}`} loading="lazy" className="aspect-square w-full object-cover" />}
                <Remove label={`Remove ${kind === "video" ? "video" : "photo"} ${i + 1}`} onClick={() => change((now) => ({ gallery: now.gallery?.filter((file) => file.id !== id) }))} />
              </li>
            ))}
          </ul>
        )}
        {room > 0 && <Pick label="Add photos or videos" accept="image/*,video/mp4,video/quicktime,video/webm" multiple busy={more.busy} onFiles={(files) => more.upload(files.slice(0, room), "picture", ({ id, kind }) => change((now) => ({ gallery: [...(now.gallery ?? []), { id, kind }].slice(0, MAX_GALLERY) })))} />}
        {more.problems}
      </Part>
      <TextArea label="Our story (optional)" rows={5} maxLength={1500} value={draft.story ?? ""} onChange={(event) => change({ story: event.target.value })} hint="How you met, or a few words about the day" />
    </Section>
  );
}

export function Music({ eventId, draft, change }: Props) {
  const { busy, upload, problems } = useUpload(eventId);
  const own = draft.music && draft.music !== MELODY ? draft.music : undefined;
  const [asked, setAsked] = useState(false);
  const choice = own || asked ? "own" : draft.music ? "melody" : "none";
  const names = { none: "No music", melody: "Celora melody", own: "My own song" };
  return (
    <Section title="Music" summary={names[choice]}>
      <p className="text-ink-soft">It starts when a guest opens the invitation. Guests can turn it off.</p>
      <ChipGroup label="Music" options={(["none", "melody", "own"] as const).map((value) => ({ value, label: names[value] }))} value={choice} onChange={(value) => { setAsked(value === "own"); if (value !== "own") change({ music: value === "melody" ? MELODY : undefined }); }} />
      {choice === "own" && (
        <div className="grid gap-3">
          {own && <audio controls preload="none" src={fileUrl(own)} aria-label="Your song" className="w-full" />}
          <Pick label={own ? "Change the song" : "Choose a song"} accept="audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a" busy={busy} onFiles={([file]) => upload([file], "music", ({ id }) => change({ music: id }))} />
          <p className="text-ink-soft">MP3 or M4A, up to {MAX_MUSIC_BYTES / 1024 / 1024} MB. Use only music that you are allowed to share.</p>
          {problems}
        </div>
      )}
    </Section>
  );
}

export function DressColoursField({ draft, change }: Omit<Props, "eventId">) {
  const colours = draft.dressColours ?? [];
  return (
    <Part title="Colours to wear (optional)">
      <ul aria-label="Ready colours" className="grid grid-cols-2 gap-2.5">
        {DRESS_COLOURS.map(({ name, colours: pair }) => {
          const on = pair.join() === colours.join();
          return (
            <li key={name}>
              <button type="button" aria-pressed={on} onClick={() => change({ dressColours: on ? [] : [...pair] })} className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-line bg-white px-3 py-2 text-left leading-tight font-medium hover:border-violet aria-pressed:border-violet aria-pressed:bg-(--butter) max-sm:h-full max-sm:flex-col max-sm:items-start max-sm:gap-2">
                <span aria-hidden="true" className="flex shrink-0">{pair.map((colour) => <span key={colour} style={{ backgroundColor: colour }} className="-ml-2.5 size-8 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.12)] first:ml-0" />)}</span>{name}
              </button>
            </li>
          );
        })}
      </ul>
      <p>{colours.length ? "Your colours. Tap one to change it." : "Or add your own colours."}</p>
      {colours.length > 0 && <ul className="flex flex-wrap gap-3">
        {colours.map((colour, i) => (
          <li key={i} className="flex items-center rounded-full border border-line bg-white">
            <input type="color" aria-label={`Colour ${i + 1}`} value={colour} onChange={(event) => change({ dressColours: colours.map((item, at) => (at === i ? event.target.value : item)) })} className="size-12 cursor-pointer rounded-full bg-transparent p-1.5" />
            <button type="button" aria-label={`Remove colour ${i + 1}`} onClick={() => change({ dressColours: colours.filter((_, at) => at !== i) })} className="grid size-11 place-items-center"><CloseIcon /></button>
          </li>
        ))}
      </ul>}
      {colours.length < 5 && <Button variant="secondary" className="justify-self-start" onClick={() => change({ dressColours: [...colours, ["#f3cd4e", "#f4e3d7", "#b9c9a8", "#8fa9bf", "#6b3f4b"][colours.length]] })}>Add a colour</Button>}
    </Part>
  );
}

export function RepliesAndThanks({ draft, change }: Omit<Props, "eventId">) {
  const contacts = draft.contacts ?? [];
  const meals = cleanList(draft.meals);
  return (
    <Section title="Meals, contact and thank you" summary={[meals.length && `${meals.length} meals`, contacts.some((contact) => contact.phone) && "Contact", draft.thanks && "Thank-you message"].filter(Boolean).join(", ") || "Nothing added yet"}>
      <TextField label="Meal choices (optional)" hint="Put a comma between them, such as Chicken, Fish, Vegetarian. Guests choose when they reply." maxLength={200} defaultValue={draft.meals?.join(", ")} onChange={(event) => change({ meals: cleanList(event.target.value.split(",").map((meal) => meal.slice(0, 41).trim().slice(0, 40))).slice(0, 6) })} />
      {[0, 1].slice(0, Math.min(2, contacts.length + 1)).map((i) => {
        const now = contacts[i] ?? { name: "", phone: "" };
        const edit = (changes: Partial<typeof now>) => change({ contacts: [...contacts.slice(0, i), { ...now, ...changes }, ...contacts.slice(i + 1)].filter((contact, at, all) => contact.name || contact.phone || at < all.length - 1) });
        return (
          <div key={i} className="grid gap-4 sm:grid-cols-2">
            <TextField label={i ? "Second contact (optional)" : "Contact name (optional)"} maxLength={40} autoComplete="off" value={now.name} onChange={(event) => edit({ name: event.target.value })} />
            <TextField label={i ? "Second WhatsApp number" : "WhatsApp number"} type="tel" maxLength={20} autoComplete="off" value={now.phone} onChange={(event) => edit({ phone: event.target.value })} hint={i ? undefined : "Everyone with the invitation can see it"} />
          </div>
        );
      })}
      <TextArea label="Thank-you message (optional)" maxLength={300} value={draft.thanks ?? ""} onChange={(event) => change({ thanks: event.target.value })} hint="The last words of the invitation" />
    </Section>
  );
}
