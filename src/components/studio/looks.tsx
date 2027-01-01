"use client";

import { OnHanger } from "@/components/invitation/clothes";
import { DressColoursField } from "@/components/studio/extras";
import { Section } from "@/components/studio/section";
import { TextField } from "@/components/ui/field";
import { CLOTHES, CLOTH_IDS } from "@/lib/clothes";
import { ownColours, THEMES, type ColourTheme } from "@/lib/colour-theme";
import type { Draft } from "@/lib/draft";

type Props = { draft: Draft; change: (changes: Partial<Draft>) => void };
const tile = "relative flex min-h-14 w-full items-center gap-3 rounded-2xl max-sm:h-full max-sm:flex-col max-sm:items-start max-sm:gap-2 border border-line bg-white px-3 py-2 text-left leading-tight font-medium hover:border-(--sun) aria-pressed:border-(--sun) aria-pressed:bg-(--butter)";
const Dots = ({ colours }: { colours: string[] }) => <span aria-hidden="true" className="flex shrink-0">{colours.map((colour, i) => <span key={i} style={{ backgroundColor: colour }} className="-ml-2.5 size-8 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.12)] first:ml-0" />)}</span>;

/** Ready colour themes, and two colours of their own. */
export function Colours({ draft, change }: Props) {
  const { theme } = draft;
  const ready = THEMES.find(({ main, accent }) => main === theme?.main && accent === theme.accent);
  const mine = Boolean(theme && !ready);
  const own = ownColours(draft.templateId);
  const set = (colours: Partial<ColourTheme>) => change({ theme: { main: theme?.main ?? own.ink, accent: theme?.accent ?? own.accent, ...colours } });
  return (
    <Section title="Colours" summary={!theme ? "Colours of the design" : ready?.name ?? "Your own colours"}>
      <ul aria-label="Colour themes" className="grid grid-cols-2 gap-2.5">
        <li><button type="button" aria-pressed={!theme} onClick={() => change({ theme: undefined })} className={tile}><Dots colours={[own.background, own.accent]} />Colours of the design</button></li>
        {THEMES.map(({ name, main, accent }) => <li key={name}><button type="button" aria-pressed={ready?.name === name} onClick={() => change({ theme: { main, accent } })} className={tile}><Dots colours={[main, accent]} />{name}</button></li>)}
      </ul>
      <div role="group" aria-label="Your own colours" className={`grid gap-3 rounded-2xl border p-4 ${mine ? "border-(--sun) bg-(--butter)" : "border-line"}`}>
        <div><p className="font-semibold">Your own colours</p><p className={mine ? "" : "text-ink-soft"}>Choose two. Words stay easy to read.</p></div>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {([["main", "Main colour", own.ink], ["accent", "Second colour", own.accent]] as const).map(([key, label, first]) => (
            <label key={key} className="flex min-h-12 cursor-pointer items-center gap-2.5"><input type="color" value={theme?.[key] ?? first} onChange={(event) => set({ [key]: event.target.value })} className="size-12 cursor-pointer rounded-full border border-line bg-white p-1.5" />{label}</label>
          ))}
        </div>
      </div>
    </Section>
  );
}

/** What to wear: words, clothes on hangers and colours. */
export function DressCode({ draft, change }: Props) {
  const chosen = draft.clothes ?? [];
  const colours = draft.dressColours ?? [];
  return (
    <Section title="Dress code" summary={[draft.dressCode, chosen.map((cloth) => CLOTHES[cloth].en).join(", "), colours.length > 0 && `${colours.length} ${colours.length === 1 ? "colour" : "colours"}`].filter(Boolean).join(", ") || "Nothing added yet"}>
      <TextField label="Dress code (optional)" maxLength={100} value={draft.dressCode} onChange={(event) => change({ dressCode: event.target.value })} />
      <div role="group" aria-label="Clothes" className="grid gap-3">
        <div><p className="font-semibold">Clothes (optional)</p><p className="text-ink-soft">Tap what you would like guests to wear.</p></div>
        <ul className="grid grid-cols-3 gap-2.5">
          {CLOTH_IDS.map((cloth) => {
            const at = chosen.indexOf(cloth);
            return (
              <li key={cloth}>
                <button type="button" aria-pressed={at >= 0} onClick={() => change({ clothes: at >= 0 ? chosen.filter((item) => item !== cloth) : [...chosen, cloth] })} className="relative grid h-full w-full content-start justify-items-center gap-1.5 rounded-2xl border border-line bg-white px-1.5 pt-3 pb-3 text-center leading-tight font-medium hover:border-(--sun) aria-pressed:border-(--sun) aria-pressed:bg-(--butter)">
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
