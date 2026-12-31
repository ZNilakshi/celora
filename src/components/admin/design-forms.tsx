"use client";

import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import { STAGE_LABELS, type DesignStage } from "@/lib/design";
import { shrinkPhoto } from "@/lib/shrink-photo";

export function DesignSettingsForm({ eventId, choices, templateId, suggested, dueDate }: { eventId: string; choices: { id: string; name: string; other: boolean }[]; templateId?: string; suggested?: string; dueDate?: string }) {
  const [chosen, setChosen] = useState(templateId ?? suggested ?? "");
  const [saved, setSaved] = useState(false);
  const { busy, error, save } = useSave();
  return (
    <form noValidate className="grid grid-cols-1 gap-4" onChange={() => setSaved(false)} onSubmit={(event) => {
      event.preventDefault();
      const date = String(new FormData(event.currentTarget).get("dueDate"));
      save(() => callApi(`/api/admin/designs/${eventId}`, "PUT", { templateId: chosen, dueDate: date }), () => setSaved(true));
    }}>
      <SelectField label="Design the customer sees" value={chosen} onChange={(event) => setChosen(event.target.value)} options={[["", "None yet"], ...choices.map(({ id, name }) => [id, name] as const)]} />
      {choices.find(({ id }) => id === chosen)?.other && <p className="bg-[#f7e1df] p-4 font-medium text-danger">This design was made for another customer. Are you sure?</p>}
      <TextField type="date" label="Ready by (optional)" name="dueDate" defaultValue={dueDate} />
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
        {chosen && <a href={`/design-preview/${eventId}?design=${encodeURIComponent(chosen)}`} target="_blank" rel="noopener" className={buttonClass("secondary")}>Preview it yourself</a>}
      </div>
      <p role="status" className="empty:hidden">{saved && "Saved. The customer sees this on their dashboard."}</p>
    </form>
  );
}

const STAGES = (["designing", "review", "idea"] as const).map((stage) => [stage, STAGE_LABELS[stage]] as const);

export function DesignUpdateForm({ eventId, stage }: { eventId: string; stage?: DesignStage }) {
  const [text, setText] = useState("");
  const [picture, setPicture] = useState<File | null>(null);
  const [sent, setSent] = useState(false);
  const [progress, setProgress] = useState(stage === "review" ? "review" : "designing");
  const { busy, error, save } = useSave();
  return (
    <form noValidate className="grid grid-cols-1 gap-4" onChange={() => setSent(false)} onSubmit={(event) => {
      event.preventDefault();
      const body = new FormData(event.currentTarget);
      save(async () => {
        body.delete("picture");
        if (picture) body.set("picture", (await shrinkPhoto(picture, 1600, "progress.jpg")) ?? picture);
        await callApi(`/api/admin/designs/${eventId}`, "POST", body);
      }, () => { setText(""); setPicture(null); setSent(true); });
    }}>
      <SelectField label="Progress" name="stage" value={progress} onChange={(event) => setProgress(event.target.value)} options={STAGES} />
      <TextArea label="Message to the customer" name="text" rows={4} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
      <label className="grid min-h-24 place-content-center gap-1 border-2 border-dashed border-violet/50 bg-white px-4 py-5 text-center has-focus-visible:outline-3 has-focus-visible:outline-indigo">
        <span className="font-semibold wrap-anywhere text-violet">{picture ? picture.name : "Add a progress picture (optional)"}</span>
        <span className="text-ink-soft">A sketch or screenshot, JPG, PNG or WebP</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onClick={(event) => { event.currentTarget.value = ""; }} onChange={(event) => setPicture(event.target.files?.[0] ?? null)} />
      </label>
      <ErrorText>{error}</ErrorText>
      <Button type="submit" className="justify-self-start" disabled={busy}>{busy ? "Sending…" : "Send update"}</Button>
      <p role="status" className="empty:hidden">{sent && "Sent. The customer sees it on their dashboard."}</p>
    </form>
  );
}
