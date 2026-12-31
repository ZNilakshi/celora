"use client";

import { useState } from "react";
import { DesignSlides } from "@/components/site/design-slides";
import { PhonePreview } from "@/components/site/phone-preview";
import { CATEGORY_LABELS, TEMPLATE_CATEGORIES, type TemplateEntry } from "@/lib/templates";

/** One slide show for each kind of event, in the order of TEMPLATE_CATEGORIES. */
export function DesignGallery({ templates, level = 3 }: { templates: TemplateEntry[]; /** Of the titles. */ level?: 2 | 3 }) {
  const [preview, setPreview] = useState<TemplateEntry | null>(null);
  return (
    <div className="grid grid-cols-1 gap-16 md:gap-24">
      {TEMPLATE_CATEGORIES.map((category) => {
        const designs = templates.filter((template) => template.category === category);
        return designs.length > 0 && (
          <DesignSlides key={category} id={category} title={CATEGORY_LABELS[category]} note={category === "wedding" ? "Also for homecomings" : undefined} designs={designs} level={level} stopped={preview !== null} onPreview={setPreview} />
        );
      })}
      <PhonePreview template={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
