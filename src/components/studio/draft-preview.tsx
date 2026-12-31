"use client";

import { createElement, lazy, Suspense, useEffect, useState } from "react";
import { templateLoaders } from "@/generated/template-loaders";
import { draftToInvitation, type Draft } from "@/lib/draft";

const designs = Object.fromEntries(Object.entries(templateLoaders).map(([id, load]) => [id, lazy(load)]));

/** Sits in the editor's phone frame and draws the draft the editor sends. Holds no data of its own. */
export function DraftPreview() {
  const [draft, setDraft] = useState<Draft | null>(null);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === window.parent && event.data?.type === "draft") setDraft(event.data.draft);
    };
    window.addEventListener("message", receive);
    if (window.parent !== window) window.parent.postMessage({ type: "preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, []);

  if (!draft || !designs[draft.templateId]) return <p className="p-6">Loading your preview…</p>;
  return (
    <Suspense fallback={<p className="p-6">Loading your preview…</p>}>
      {createElement(designs[draft.templateId], { data: draftToInvitation(draft) })}
      <div className="watermark" aria-hidden="true" />
    </Suspense>
  );
}
