"use client";

import { useState, type CSSProperties } from "react";
import { OnHanger } from "@/components/invitation/clothes";
import { lettersOf } from "@/components/invitation/fonts";
import { DressColoursField } from "@/components/studio/extras";
import { Section } from "@/components/studio/section";
import { ChipGroup } from "@/components/ui/chip-group";
import { TextField } from "@/components/ui/field";
import { CLOTHES, CLOTH_IDS } from "@/lib/clothes";
import type { Language } from "@/lib/invitation";
import { LETTERING, type Lettering } from "@/lib/lettering";
import type { Draft } from "@/lib/draft";

type Props = { draft: Draft; change: (changes: Partial<Draft>) => void };
const fontTile = "grid h-full min-h-20 w-full content-center rounded-2xl border border-line bg-white px-4 py-2 text-left hover:border-violet aria-pressed:border-violet aria-pressed:bg-(--butter)";
const ALPHABETS = { en: "English", si: "Sinhala", ta: "Tamil" } as const satisfies Record<Language, string>;
const TABS = (Object.keys(ALPHABETS) as Language[]).map((value) => ({ value, label: ALPHABETS[value] }));
/** Shown when their names are not in this alphabet. */
const SAMPLE: Record<Language, [letters: RegExp, words: string]> = { en: [/[a-z]/i, "Your names"], si: [/[\u0D80-\u0DFF]/, "ආයුබෝවන්"], ta: [/[\u0B80-\u0BFF]/, "வணக்கம்"] };

/** The letters of the names and headings, for each alphabet, shown with their own names. */
export function Font({ draft, change }: Props) {
  const [alphabet, setAlphabet] = useState<Language>(draft.language);
  const chosen = draft.lettering ?? {};
  const names = draft.names.map((name) => name.trim()).filter(Boolean).join(" & ");
  const [letters, words] = SAMPLE[alphabet];
  const fonts: Record<string, string> = LETTERING[alphabet];
  const choose = (id?: string) => change({ lettering: { ...chosen, [alphabet]: id } as Lettering });
  const summary = (Object.keys(ALPHABETS) as Language[]).flatMap((language) => chosen[language] ? [`${ALPHABETS[language]}: ${(LETTERING[language] as Record<string, string>)[chosen[language]]}`] : []).join(", ");
  return (
    <Section title="Font" summary={summary || "Font of the design"}>
      <ChipGroup label="Letters" options={TABS} value={alphabet} onChange={setAlphabet} />
      <p className="text-ink-soft">For the {ALPHABETS[alphabet]} names and headings in your invitation.</p>
      <ul aria-label={`${ALPHABETS[alphabet]} fonts`} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <li><button type="button" aria-pressed={!chosen[alphabet]} onClick={() => choose()} className={fontTile}><span className="text-xl font-medium">Font of the design</span></button></li>
        {Object.entries(fonts).map(([id, name]) => {
          const { className, style } = lettersOf({ [alphabet]: id });
          return (
            <li key={id}>
              <button type="button" aria-label={name} aria-pressed={chosen[alphabet] === id} onClick={() => choose(id)} className={fontTile}>
                <span lang={alphabet} style={{ ...style, fontFamily: Object.keys(style).map((own) => `var(${own})`).join() } as CSSProperties} className={`block w-full truncate pt-1 pb-2 text-[1.75rem] leading-snug ${className}`}>{letters.test(names) ? names : words}</span>
                <span className="text-ink-soft">{name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/** What to wear: words, clothes on hangers and colours. */
export function DressCode({ draft, change }: Props) {
  const chosen = draft.clothes ?? [];
  const colours = draft.dressColours ?? [];
  return (
    <Section title="Dress code and colours" summary={[draft.dressCode, chosen.map((cloth) => CLOTHES[cloth].en).join(", "), colours.length > 0 && `${colours.length} ${colours.length === 1 ? "colour" : "colours"}`].filter(Boolean).join(", ") || "Clothes and colours to wear"}>
      <TextField label="Dress code (optional)" maxLength={100} value={draft.dressCode} onChange={(event) => change({ dressCode: event.target.value })} />
      <div role="group" aria-label="Clothes" className="grid gap-3">
        <div><p className="font-semibold">Clothes (optional)</p><p className="text-ink-soft">Tap what you would like guests to wear.</p></div>
        <ul className="grid grid-cols-3 gap-2.5">
          {CLOTH_IDS.map((cloth) => {
            const at = chosen.indexOf(cloth);
            return (
              <li key={cloth}>
                <button type="button" aria-pressed={at >= 0} onClick={() => change({ clothes: at >= 0 ? chosen.filter((item) => item !== cloth) : [...chosen, cloth] })} className="relative grid h-full w-full content-start justify-items-center gap-1.5 rounded-2xl border border-line bg-white px-1.5 pt-3 pb-3 text-center leading-tight font-medium hover:border-violet aria-pressed:border-violet aria-pressed:bg-(--butter)">
                  <span aria-hidden="true" className="h-1 w-full rounded-full bg-[#b9ad8f]" />
                  <OnHanger cloth={cloth} colour={at >= 0 && colours.length ? colours[at % colours.length] : "#d8b24a"} className="-mt-2.5 w-full max-w-28" />
                  {CLOTHES[cloth].en}
                  {at >= 0 && <span aria-hidden="true" className="absolute top-5 right-1.5 grid size-6 place-items-center rounded-full bg-violet-deep text-sm text-ivory">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <DressColoursField draft={draft} change={(changes) => change(typeof changes === "function" ? changes(draft) : changes)} />
    </Section>
  );
}
