"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { formatLkr } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import { drinksEstimate, type DrinkKind, type DrinksPlan } from "@/lib/planner";

/** Numbers stay as text while typing, so a field can be empty for a moment. */
type KindText = { name: string; share: string; servings: string; price: string };
const toText = (kind: DrinkKind): KindText => ({ name: kind.name, share: String(kind.share), servings: String(kind.servings), price: kind.price ? String(kind.price) : "" });
const number = (text: string) => { const value = Number(text); return Number.isFinite(value) && value >= 0 ? value : 0; };

export function Drinks({ eventId, plan, coming }: { eventId: string; plan: DrinksPlan; coming: number }) {
  const [people, setPeople] = useState({ drinkers: String(plan.drinkers), hours: String(plan.hours), perHour: String(plan.perHour) });
  const [kinds, setKinds] = useState(plan.kinds.map(toText));
  const [saved, setSaved] = useState("");
  const { busy, error, save } = useSave();
  const now: DrinksPlan = {
    drinkers: Math.round(number(people.drinkers)), hours: number(people.hours), perHour: number(people.perHour),
    kinds: kinds.map((kind) => ({ name: kind.name, share: number(kind.share), servings: Math.max(1, number(kind.servings)), price: Math.round(number(kind.price)) })),
  };
  const result = drinksEstimate(now);
  const share = now.kinds.reduce((sum, kind) => sum + kind.share, 0);
  const setKind = (index: number, values: Partial<KindText>) => { setSaved(""); setKinds(kinds.map((kind, i) => (i === index ? { ...kind, ...values } : kind))); };
  const send = (addToBudget: boolean) => save(() => callApi(`/api/events/${eventId}/planner`, "PUT", { drinks: now, addToBudget }), () => setSaved(addToBudget ? "Saved, and your budget is updated." : "Saved."));
  const missingPrice = now.kinds.some((kind) => kind.share > 0 && !kind.price);
  const field = (key: keyof typeof people) => ({ type: "number", inputMode: "decimal" as const, min: 0, value: people[key], onChange: (e: { target: { value: string } }) => { setSaved(""); setPeople({ ...people, [key]: e.target.value }); } });

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="grid grid-cols-1 gap-6">
        <Card className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <TextField label="Guests who drink" hint={`${coming} people said yes`} {...field("drinkers")} />
          <TextField label="Hours" step="0.5" hint="How long drinks are served" {...field("hours")} />
          <TextField label="Drinks an hour" step="0.5" hint="For each person" {...field("perHour")} />
        </Card>
        <Card className="grid grid-cols-1 gap-5">
          <h2 className="text-2xl">Drinks</h2>
          {kinds.map((kind, index) => (
            <fieldset key={index} className="grid min-w-0 grid-cols-3 gap-3 border-t border-line pt-4">
              <legend className="sr-only">{kind.name || `Drink ${index + 1}`}</legend>
              <div className="col-span-3"><TextField label="Drink and bottle size" maxLength={60} value={kind.name} onChange={(e) => setKind(index, { name: e.target.value })} /></div>
              <TextField label="Share %" type="number" inputMode="decimal" min={0} max={100} value={kind.share} onChange={(e) => setKind(index, { share: e.target.value })} />
              <TextField label="In a bottle" type="number" inputMode="decimal" min={1} value={kind.servings} onChange={(e) => setKind(index, { servings: e.target.value })} />
              <TextField label="Price (Rs.)" type="number" inputMode="numeric" min={0} placeholder="0" value={kind.price} onChange={(e) => setKind(index, { price: e.target.value })} />
              {kinds.length > 1 && <Button variant="quiet" className="col-span-3 justify-self-start px-0" aria-label={`Remove ${kind.name || `drink ${index + 1}`}`} onClick={() => { setSaved(""); setKinds(kinds.filter((_, i) => i !== index)); }}>Remove</Button>}
            </fieldset>
          ))}
          {kinds.length < 8 && <Button variant="secondary" className="justify-self-start" onClick={() => setKinds([...kinds, { name: "", share: "0", servings: "10", price: "" }])}>Add a drink</Button>}
          <p className="text-ink-soft">“In a bottle” is how many drinks one bottle pours. We count 50 ml of spirits, 150 ml of wine and half a large beer as one drink.</p>
        </Card>
      </div>
      <Card className="grid grid-cols-1 gap-4 lg:sticky lg:top-4">
        <h2 className="text-2xl">You need about</h2>
        <ul className="divide-y divide-line border-y border-line">
          {result.kinds.map((kind, i) => <li key={i} className="flex justify-between gap-3 py-2"><span className="min-w-0 wrap-anywhere">{kind.name || "Drink"}</span><strong className="shrink-0">{kind.bottles} {kind.bottles === 1 ? "bottle" : "bottles"}</strong></li>)}
        </ul>
        <p>{result.drinks} drinks in total</p>
        <p>Estimated cost<br /><output className="font-display text-3xl text-violet">{formatLkr(result.cost)}</output></p>
        {missingPrice && <p className="text-ink-soft">Type your shop&apos;s prices to complete the cost.</p>}
        {Math.abs(share - 100) >= 0.01 && <p role="alert" className="font-medium text-danger">The shares add up to {Number(share.toFixed(2))}%. Make them 100%.</p>}
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy || Math.abs(share - 100) >= 0.01} onClick={() => send(true)}>{busy ? "Saving…" : "Save and add to budget"}</Button>
        <Button variant="secondary" disabled={busy || Math.abs(share - 100) >= 0.01} onClick={() => send(false)}>Save only</Button>
        <p role="status" className="empty:hidden">{saved}</p>
      </Card>
    </div>
  );
}
