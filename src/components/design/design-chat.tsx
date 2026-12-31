"use client";

import { useState } from "react";
import { ChatList } from "@/components/design/chat-list";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";
import type { DesignStage, DesignUpdate } from "@/lib/design";
import { shrinkPhoto } from "@/lib/shrink-photo";

export function ApproveButton({ eventId }: { eventId: string }) {
  const { busy, error, save } = useSave();
  return (
    <>
      <Button className="justify-self-start" disabled={busy} onClick={() => {
        if (!window.confirm("Approve this design? It becomes the design of your invitation.")) return;
        const body = new FormData();
        body.set("action", "approve");
        save(() => callApi(`/api/events/${eventId}/design`, "POST", body));
      }}>Approve this design</Button>
      <ErrorText>{error}</ErrorText>
    </>
  );
}

/** The customer's conversation with the team about one design. */
export function DesignChat({ eventId, stage, updates }: { eventId: string; stage: DesignStage; /** Newest first. */ updates: DesignUpdate[] }) {
  const [text, setText] = useState("");
  const [picture, setPicture] = useState<File | null>(null);
  const { busy, error, save } = useSave();
  const send = (action: "reply" | "changes") => save(async () => {
    const body = new FormData();
    body.set("action", action);
    body.set("text", text);
    if (picture) body.set("picture", (await shrinkPhoto(picture, 1600, "picture.jpg")) ?? picture);
    await callApi(`/api/events/${eventId}/design`, "POST", body);
  }, () => { setText(""); setPicture(null); });
  const empty = !text.trim() && !picture;
  return (
    <div className="grid grid-cols-1 gap-5">
      <ChatList updates={updates} />
      <form noValidate className="grid grid-cols-1 gap-3 border-t border-line pt-5" onSubmit={(event) => { event.preventDefault(); send("reply"); }}>
        <TextArea label="Write a message" rows={3} maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} />
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={busy || empty}>{busy ? "Sending…" : "Send message"}</Button>
          {stage === "review" && <Button variant="secondary" disabled={busy || empty} onClick={() => send("changes")}>Ask for changes</Button>}
          <label className="inline-flex min-h-12 cursor-pointer items-center border border-violet/35 bg-paper px-6 py-2.5 font-semibold wrap-anywhere text-violet hover:border-violet has-focus-visible:outline-3 has-focus-visible:outline-indigo">
            {picture ? picture.name : "Add a picture"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onClick={(event) => { event.currentTarget.value = ""; }} onChange={(event) => setPicture(event.target.files?.[0] ?? null)} />
          </label>
        </div>
        {stage === "review" && <p className="text-ink-soft">To change something, write it above, then tap Ask for changes.</p>}
      </form>
    </div>
  );
}
