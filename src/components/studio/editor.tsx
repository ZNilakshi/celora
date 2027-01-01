"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PlaceTop } from "@/components/account/places";
import { Button } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextArea, TextField } from "@/components/ui/field";
import { CloseIcon } from "@/components/ui/icons";
import { VenueFields } from "@/components/ui/venue-fields";
import { DesignChoice, type DesignOption } from "@/components/studio/design-choice";
import { Music, PhotosAndStory, RepliesAndThanks } from "@/components/studio/extras";
import { DressCode, Font } from "@/components/studio/looks";
import { Section, SectionGroup } from "@/components/studio/section";
import { ScreenFrame, type Screen } from "@/components/studio/screen-frame";
import { templates } from "@/generated/templates";
import { callApi } from "@/lib/api-client";
import { quiet } from "@/lib/quiet";
import { isDate, isTime, type Draft } from "@/lib/draft";
import { EVENT_KINDS, isCoupleEvent } from "@/lib/event-types";
import type { ProgrammeItem } from "@/lib/invitation";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "si", label: "සිංහල" },
  { value: "ta", label: "தமிழ்" },
] as const;

const SCREENS = [{ value: "phone", label: "Phone" }, { value: "computer", label: "Computer" }] as const;

type SaveState = "saved" | "saving" | "failed";

/** With `details`, only what the invitation says: our team makes the design, so there is no design, font or preview here. */
export function Editor({ eventId, initial, note, planCard, ownDesign, details = false }: { details?: boolean; /** Their custom design, once approved. */ ownDesign?: DesignOption; /** Shown above the pay button until the invitation is paid. */ planCard?: ReactNode; eventId: string; initial: Draft; note: string }) {
  const kind = EVENT_KINDS[initial.eventType];
  const designs = [...(ownDesign ? [ownDesign] : []), ...templates.filter((t) => t.category === kind.group).map(({ id, name, thumbnail }) => ({ id, name, thumbnail }))];
  const [draft, setDraft] = useState(initial);
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [screen, setScreen] = useState<Screen>("phone");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [problem, setProblem] = useState("");
  const latest = useRef(initial);
  const saved = useRef(initial);
  const saving = useRef<Promise<boolean> | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const frame = useRef<HTMLIFrameElement>(null);
  const router = useRouter();

  /** Saves until the server has the latest version. One request at a time, so older text never lands last. */
  const save = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current);
    // Without this, the steps below would end at once and leave a finished save in `saving`, and nothing would be saved after it.
    if (!saving.current && saved.current === latest.current) {
      setSaveState("saved");
      return Promise.resolve(true);
    }
    saving.current ??= (async () => {
      try {
        while (saved.current !== latest.current) {
          setSaveState("saving");
          const sending = latest.current;
          await callApi(`/api/events/${eventId}`, "PUT", sending);
          saved.current = sending;
        }
        setSaveState("saved");
        return true;
      } catch (error) {
        setProblem(error instanceof Error ? error.message : "");
        setSaveState("failed");
        return false;
      } finally {
        saving.current = null;
      }
    })();
    return saving.current;
  }, [eventId]);

  function change(changes: Partial<Draft> | ((now: Draft) => Partial<Draft>)) {
    const next = { ...latest.current, ...(typeof changes === "function" ? changes(latest.current) : changes) };
    latest.current = next;
    setDraft(next);
    setSaveState("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, 700);
  }

  // The preview frame asks for the draft when it is ready, then gets every change.
  useEffect(() => {
    const send = () => frame.current?.contentWindow?.postMessage({ type: "draft", draft: latest.current }, window.location.origin);
    send();
    const answer = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.data?.type === "preview-ready") send();
    };
    window.addEventListener("message", answer);
    return () => window.removeEventListener("message", answer);
  }, [draft]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (saved.current !== latest.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (saved.current !== latest.current) void save(); // leaving through a link
    };
  }, [save]);

  async function finish() {
    if (await save()) router.push(details ? `/app?event=${eventId}` : `/app/pay/${eventId}`);
  }

  const changeItem = (index: number, changes: Partial<ProgrammeItem>) =>
    change({ programme: draft.programme.map((item, i) => (i === index ? { ...item, ...changes } : item)) });

  const lateReply = draft.replyBy > draft.date ? "This is after the event" : undefined;

  const language = (
    <>
      <ChipGroup label="Language of headings and buttons" options={LANGUAGES} value={draft.language} onChange={(value) => change({ language: value })} />
      <p className="text-ink-soft">Language changes the headings, buttons and dates. Your own words stay as you type them.</p>
    </>
  );

  return (
    <div>
      {/* On phones and tablets you see one at a time. */}
      {!details && <div role="group" aria-label="Show" className="sticky top-0 z-20 bg-(--cream)/90 px-5 py-2 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-sm grid-cols-2 gap-1 rounded-full border border-line bg-white p-1">
          {(["edit", "preview"] as const).map((each) => (
            <button key={each} type="button" aria-pressed={view === each} onClick={() => { setView(each); if (each === "edit") quiet(); }} className="min-h-11 rounded-full font-semibold text-ink-soft aria-pressed:bg-(--sun) aria-pressed:text-violet-deep">{each === "edit" ? "Edit" : "Preview"}</button>
          ))}
        </div>
      </div>}
      <main className={`page-width grid grid-cols-1 gap-10 lg:py-10 ${details ? "max-w-4xl!" : screen === "phone" ? "lg:grid-cols-[minmax(0,1fr)_23rem]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"}`}>
        <div className={`min-w-0 grid-cols-1 content-start gap-8 py-6 lg:grid lg:py-0 ${view === "edit" ? "grid" : "hidden"}`}>
          <PlaceTop tone="white" title={details ? "Your details" : "Your invitation"}>
            <p role="status" className="flex items-center gap-2.5 text-base">
              <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${saveState === "saved" ? "bg-[#1a9c50]" : saveState === "saving" ? "bg-[#e2a11f]" : "bg-danger"}`} />
              {saveState === "saving" && "Saving…"}
              {saveState === "saved" && `Saved. ${note}`}
              {saveState === "failed" && <span className="text-danger">Not saved. {problem}</span>}
            </p>
            {saveState === "failed" && <Button variant="secondary" className="mt-3" onClick={save}>Try saving again</Button>}
          </PlaceTop>

          <SectionGroup title={details ? "Photos and music" : "How it looks"}>
          {!details && <Section title="Design" summary={designs.find((d) => d.id === draft.templateId)?.name}>
            <DesignChoice eventId={eventId} designs={designs} value={draft.templateId} save={save} onChange={(templateId) => change({ templateId })} />
            {language}
          </Section>}

          {!details && <Font draft={draft} change={change} />}
          <PhotosAndStory eventId={eventId} draft={draft} change={change} />
          <Music eventId={eventId} draft={draft} change={change} />
          </SectionGroup>

          <SectionGroup title="What it says">
          <Section title="Names and words" summary={draft.names.filter(Boolean).join(" & ")}>
            <TextField label={kind.first.label} maxLength={40} value={draft.names[0]} onChange={(e) => change({ names: [e.target.value, draft.names[1]] })} />
            {kind.second && <TextField label={kind.second.label} maxLength={40} value={draft.names[1]} onChange={(e) => change({ names: [draft.names[0], e.target.value] })} />}
            {kind.detail && <TextField label={kind.detail.label} hint={kind.detail.hint} maxLength={kind.detail.max} inputMode={kind.detail.digits && "numeric"} value={draft.detail ?? ""} onChange={(e) => change({ detail: kind.detail?.digits ? e.target.value.replace(/\D/g, "") : e.target.value })} />}
            <TextField label={kind.second?.missing ? "Line above the names" : "Line above the name"} maxLength={80} value={draft.invitationLine} onChange={(e) => change({ invitationLine: e.target.value })} />
            <TextArea label="Message" maxLength={300} value={draft.message} onChange={(e) => change({ message: e.target.value })} />
            {details && language}
          </Section>

          <Section title="Date and venue" summary={[draft.date, draft.time, draft.venueName].filter(Boolean).join(", ")} problem={lateReply && `Reply by: ${lateReply}`}>
            {/* These keep their own text while it is incomplete, and save once it is a full date or time. */}
            <TextField type="date" label="Date" defaultValue={draft.date} onChange={(e) => isDate(e.target.value) && change({ date: e.target.value })} />
            <TextField type="time" label="Start time" defaultValue={draft.time} onChange={(e) => isTime(e.target.value) && change({ time: e.target.value })} />
            <TextField type="date" label="Reply by" defaultValue={draft.replyBy} onChange={(e) => isDate(e.target.value) && change({ replyBy: e.target.value })} error={lateReply} />
            <VenueFields addressLabel="Town or address" name={draft.venueName} address={draft.venueAddress} onChange={change} />
          </Section>

          <Section title="Programme" summary={draft.programme.length === 1 ? "1 item" : `${draft.programme.length} items`}>
            <ul className="grid gap-5">
              {draft.programme.map((item, i) => (
                <li key={i} className="grid gap-3 rounded-2xl border border-line bg-white p-4">
                  <div className="grid grid-cols-[1fr_auto] items-end gap-2">
                    <TextField type="time" label={`Time of item ${i + 1}`} value={item.time} onChange={(e) => changeItem(i, { time: e.target.value })} />
                    <button type="button" aria-label={`Remove item ${i + 1}`} onClick={() => change({ programme: draft.programme.filter((_, at) => at !== i) })} className="grid size-12 place-items-center hover:bg-mist">
                      <CloseIcon />
                    </button>
                  </div>
                  <TextField label="What happens" maxLength={80} value={item.title} onChange={(e) => changeItem(i, { title: e.target.value })} />
                  {isCoupleEvent(draft.eventType) && <label className="flex min-h-11 items-center gap-3">
                    <input type="checkbox" className="size-5 accent-violet" checked={Boolean(item.nekath)} onChange={(e) => changeItem(i, { nekath: e.target.checked })} />
                    This is a nekath time
                  </label>}
                </li>
              ))}
            </ul>
            <Button variant="secondary" disabled={draft.programme.length >= 20} onClick={() => change({ programme: [...draft.programme, { time: draft.time, title: "" }] })}>Add to programme</Button>
          </Section>
          </SectionGroup>

          <SectionGroup title="For your guests">
          <DressCode draft={draft} change={change} />
          <RepliesAndThanks draft={draft} change={change} />
          </SectionGroup>
          <div className="mt-2 grid grid-cols-1 gap-4">
            {planCard}
            <Button onClick={finish} className="min-h-14 text-lg">{details ? "Done" : "Pay and publish"}</Button>
          </div>
        </div>

        {!details && <div className={`-mx-5 h-[calc(100dvh-10rem-env(safe-area-inset-bottom))] flex-col md:mx-0 md:h-[calc(100dvh-4.5rem)] md:pb-4 lg:sticky lg:top-6 lg:flex lg:h-[min(calc(100dvh-3rem),50rem)] lg:pb-0 ${view === "preview" ? "flex" : "hidden"}`}>
          <ChipGroup label="See it on" options={SCREENS} value={screen} onChange={setScreen} className="justify-center py-2.5 lg:pt-0" />
          <ScreenFrame screen={screen}><iframe ref={frame} title="Live preview" src="/studio/preview" className="size-full border-0 bg-white" /></ScreenFrame>
        </div>}
      </main>
    </div>
  );
}
