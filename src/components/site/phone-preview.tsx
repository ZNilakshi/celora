"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";
import { ChipGroup } from "@/components/ui/chip-group";
import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import type { EventType, Language } from "@/lib/invitation";
import type { TemplateEntry } from "@/lib/templates";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "si", label: "සිංහල" },
  { value: "ta", label: "தமிழ்" },
] as const;

/** A homecoming uses a wedding design, so the link says it. */
export const createHref = (id: string, event?: EventType) => `/sign-up?template=${encodeURIComponent(id)}${event === "homecoming" ? "&event=homecoming" : ""}`;

type Screen = "phone" | "computer";
const SCREENS = [{ value: "computer", label: "Computer" }, { value: "phone", label: "Phone" }] as const;

/** A live page in a window: full screen on phones, and a phone or computer frame on larger screens. */
export function PreviewWindow({ open, onClose, title, description, src, frameTitle = `${title} sample`, note, actions, start = "phone" }: {
  open: boolean; onClose: () => void; title: string; description: string; src: string; frameTitle?: string; note: string; actions: ReactNode; /** The first view on large screens. */ start?: Screen;
}) {
  const [screen, setScreen] = useState<Screen>(start);
  const computer = screen === "computer";
  const frame = useRef<HTMLIFrameElement>(null);

  // Escape also closes the preview while the sample itself has focus. A sample can be used before all its pictures are there,
  // so this does not wait for "load". It listens from the moment the sample takes the focus (this window then loses it: "blur"),
  // and the timer finds a page that changes while it has the focus, for example another language.
  useEffect(() => {
    if (!open) return;
    const stop = new AbortController();
    let page: Document | null = null;
    const listen = () => {
      const now = frame.current?.contentDocument ?? null;
      if (now === page) return;
      page = now;
      page?.addEventListener("keydown", (key) => {
        if (key.key === "Escape" && !key.defaultPrevented && !(key.target as Element | null)?.closest?.("dialog")) onClose();
      }, { signal: stop.signal });
    };
    listen();
    addEventListener("blur", listen, { signal: stop.signal });
    const timer = setInterval(listen, 200);
    return () => { clearInterval(timer); stop.abort(); };
  }, [open, onClose]);

  return (
    <Modal open={open} onClose={onClose} label={`${title} preview`} className="h-dvh max-h-none w-full max-w-none bg-ivory text-ink md:h-fit md:w-fit md:rounded-[2.5rem]">
      <div className="flex h-full flex-col md:h-[min(90dvh,48rem)] md:flex-row md:gap-10 md:p-8">
        <div className="contents md:order-2 md:flex md:w-[19rem] md:flex-col md:gap-5">
          <div className="order-1 flex items-center justify-between gap-3 px-5 py-1.5 md:p-0">
            <h2 className="text-2xl md:text-3xl">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close preview" className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist">
              <CloseIcon />
            </button>
          </div>
          <p className="order-2 hidden md:block">{description}</p>
          <div className="order-3 grid gap-3 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-0"><ChipGroup label="Screen" options={SCREENS} value={screen} onChange={setScreen} className="hidden! lg:flex!" />{actions}</div>
          <p className="order-4 hidden text-ink-soft md:block">{note}</p>
        </div>
        <div className={`order-2 min-h-0 flex-1 md:order-1 md:w-[23rem] md:flex-none md:rounded-[2.75rem] md:bg-[#2a2c1c] md:p-2.5 ${computer ? "lg:w-[min(calc(100vw-29rem),68rem)] lg:rounded-[1.4rem]" : ""}`}>
          <iframe
            ref={frame}
            key={src}
            title={frameTitle}
            src={src}
            className={`size-full border-0 bg-white md:rounded-[2.2rem] ${computer ? "lg:rounded-xl" : ""}`}
          />
        </div>
      </div>
    </Modal>
  );
}

/** An invitation design with sample details. */
export function PhonePreview({ template, event, onClose, start }: { template: TemplateEntry | null; event?: EventType; onClose: () => void; start?: Screen }) {
  return template && <TemplatePreview key={template.id} template={template} event={event} onClose={onClose} start={start} />;
}

function TemplatePreview({ template, event, onClose, start }: { template: TemplateEntry; event?: EventType; onClose: () => void; start?: Screen }) {
  const [language, setLanguage] = useState<Language>("en");
  return (
    <PreviewWindow
      open onClose={onClose} start={start} title={template.name} description={template.description} src={`/preview/${template.id}/${language}`} frameTitle={`${template.name} sample invitation`}
      note="The names and details are a sample. The Preview mark goes away when you publish."
      actions={<>
        {template.category === "wedding" && <ChipGroup label="Sample language" options={LANGUAGES} value={language} onChange={setLanguage} />}
        <ButtonLink variant="create" href={createHref(template.id, event)}>Create with this design</ButtonLink>
      </>}
    />
  );
}
