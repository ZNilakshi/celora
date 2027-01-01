"use client";

import { useState } from "react";
import { DesignSlides } from "@/components/site/design-slides";
import { PhonePreview } from "@/components/site/phone-preview";
import { EVENT_KINDS } from "@/lib/event-types";
import type { EventType } from "@/lib/invitation";
import { CATEGORY_LABELS, type TemplateEntry } from "@/lib/templates";

/** One row of designs for each kind of event. */
export function DesignGallery({ templates, events }: { templates: TemplateEntry[]; events: readonly EventType[] }) {
  const [preview, setPreview] = useState<{ design: TemplateEntry; event: EventType } | null>(null);
  return (
    <div className="grid grid-cols-1 gap-16 md:gap-24">
      {events.map((event) => {
        const found = templates.filter((template) => template.category === EVENT_KINDS[event].group);
        // Homecomings use the wedding designs. They start with another one, so the two rows do not look the same.
        const designs = event === "homecoming" ? [...found.slice(1), ...found.slice(0, 1)] : found;
        return designs.length > 0 && (
          <DesignSlides key={event} event={event} title={event === "homecoming" ? "Homecoming" : CATEGORY_LABELS[EVENT_KINDS[event].group]} alone={events.length === 1} designs={designs} onPreview={(design) => setPreview({ design, event })} />
        );
      })}
      <PhonePreview template={preview?.design ?? null} event={preview?.event} onClose={() => setPreview(null)} />
    </div>
  );
}
