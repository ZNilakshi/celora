"use client";

import { useState, type FormEvent } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { formatLkr } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import type { CoupleEvent } from "@/lib/event-types";
import { budgetSummary, COST_CATEGORIES, readyBudget, vendorsOf, type CostView, type VendorView } from "@/lib/planner";

export const COST_OPTIONS = COST_CATEGORIES.map((item) => [item, item] as const);
export function MoneyField({ label, name, value, hint }: { label: string; name: string; value?: number; hint?: string }) {
  return <TextField label={label} name={name} type="number" inputMode="numeric" min={0} step={1} placeholder="0" defaultValue={value || ""} hint={hint} />;
}

const USUAL = [1_000_000, 2_000_000, 3_000_000, 5_000_000];

/** The usual costs, already divided. One tap puts them in the budget. */
function ReadyBudget({ eventId, type, total }: { eventId: string; type: CoupleEvent; total: number }) {
  const [amount, setAmount] = useState(String(total || 2_000_000));
  const { busy, error, save } = useSave();
  const items = readyBudget(type, Number(amount) || 0);
  return (
    <section aria-label="Ready budget" className="rounded-3xl border border-line bg-white p-5 md:p-8">
      <h2 className="text-3xl">Start with a ready budget</h2>
      <p className="mt-1">Choose your total. We divide it between the usual costs, and you can change every amount.</p>
      <form noValidate className="mt-5 grid grid-cols-1 gap-5" onSubmit={(event) => { event.preventDefault(); save(() => callApi(`/api/events/${eventId}/planner`, "PUT", { readyBudget: Number(amount) })); }}>
        <div role="group" aria-label="Usual totals" className="flex flex-wrap gap-2">
          {USUAL.map((value) => <button key={value} type="button" aria-pressed={Number(amount) === value} onClick={() => setAmount(String(value))} className="min-h-11 rounded-full border border-line bg-white px-4 font-semibold hover:border-violet aria-pressed:border-violet aria-pressed:bg-(--sun)">{formatLkr(value)}</button>)}
        </div>
        <div className="max-w-xs"><TextField label="Your total (Rs.)" type="number" inputMode="numeric" min={0} step={1000} value={amount} onChange={(event) => setAmount(event.target.value)} /></div>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.key} className="flex items-baseline gap-3 border-b border-line pb-2.5"><span className="min-w-0 flex-1 leading-tight">{item.label}</span><span className="whitespace-nowrap">{formatLkr(item.amount)}</span></li>
          ))}
        </ul>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap items-center gap-3"><Button type="submit" disabled={busy}>{busy ? "Adding…" : "Use this budget"}</Button><p className="text-ink-soft">Only a start. Your real prices can be different.</p></div>
      </form>
    </section>
  );
}

export function Budget({ eventId, type, total, costs, vendors }: { type: CoupleEvent; eventId: string; total: number; costs: CostView[]; vendors: VendorView[] }) {
  const [open, setOpen] = useState<CostView | "new" | "total" | null>(null);
  const sum = budgetSummary(costs, vendors);
  const left = total - sum.expected;
  const matched = new Set(costs.flatMap((cost) => vendorsOf(cost, vendors)));
  const others = vendors.filter((vendor) => !matched.has(vendor));
  const isNew = costs.every((cost) => cost.key === "drinks");
  const figures = [["Estimated", sum.estimated], ["Actual so far", sum.actual], ["Paid", sum.paid], ["Still to pay", sum.toPay]] as const;
  return (
    <div className="grid grid-cols-1 gap-7">
      {isNew && <ReadyBudget eventId={eventId} type={type} total={total} />}
      {(total > 0 || sum.expected > 0) && <section aria-label="Totals" className="rounded-3xl border border-line bg-white p-5 md:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-ink-soft">Total budget</p><p className="font-display text-4xl text-violet">{total ? formatLkr(total) : "Not set"}</p></div>
          <Button variant="secondary" onClick={() => setOpen("total")}>{total ? "Change" : "Set your budget"}</Button>
        </div>
        {total > 0 && <>
          <progress value={Math.min(sum.expected, total)} max={total} aria-label="Budget used" className={`mt-4 h-4 w-full appearance-none overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-line ${left < 0 ? "[&::-moz-progress-bar]:bg-danger [&::-webkit-progress-value]:bg-danger" : "[&::-moz-progress-bar]:bg-[#ecc54e] [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-[#ecc54e]"}`} />
          <p className={`mt-1 font-semibold ${left < 0 ? "text-danger" : ""}`}>{left < 0 ? `${formatLkr(-left)} over your budget` : `${formatLkr(left)} left to plan`}</p>
        </>}
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4 md:grid-cols-4">{figures.map(([label, value]) => <div key={label}><dt className="text-ink-soft">{label}</dt><dd className="font-semibold">{formatLkr(value)}</dd></div>)}</dl>
      </section>}
      {sum.categories.length > 1 && !isNew && (
        <section>
          <h2 className="mb-3 text-2xl">Where the money goes</h2>
          <ul className="grid gap-4">
            {sum.categories.map((item) => {
              const share = sum.expected ? Math.round((item.expected / sum.expected) * 100) : 0;
              return (
                <li key={item.category}>
                  <div className="flex flex-wrap justify-between gap-x-4"><span className="font-semibold">{item.category}</span><span>{formatLkr(item.expected)} ({share}%)</span></div>
                  <div aria-hidden="true" className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line/60"><div className="h-full rounded-full bg-[#ecc54e]" style={{ width: `${share}%` }} /></div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl">Costs</h2><Button onClick={() => setOpen("new")}>Add a cost</Button></div>
        <ul className="divide-y divide-line rounded-3xl border border-line bg-white px-5 md:px-7">
          {costs.map((cost) => (
            <li key={cost.id} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold wrap-anywhere">{cost.title}</p>
                {vendorsOf(cost, vendors).map((vendor) => <p key={vendor.id} className="wrap-anywhere">{vendor.name}: {formatLkr(vendor.cost)}, paid {formatLkr(vendor.paid)}</p>)}
                {vendorsOf(cost, vendors).length > 0 ? <p className="text-ink-soft">Estimated {formatLkr(cost.estimated)}</p> : <p>{cost.actual ? `Actual ${formatLkr(cost.actual)}` : `Estimated ${formatLkr(cost.estimated)}`}{cost.paid > 0 && `, paid ${formatLkr(cost.paid)}`}</p>}
              </div>
              <Button variant="quiet" aria-label={`Edit ${cost.title}`} onClick={() => setOpen(cost)}>Edit</Button>
            </li>
          ))}
          {others.map((vendor) => (
            <li key={vendor.id} className="flex items-center gap-3 py-3"><div className="min-w-0"><p className="font-semibold wrap-anywhere">{vendor.name}</p><p className="text-ink-soft">From your vendor list</p><p>Cost {formatLkr(vendor.cost)}, paid {formatLkr(vendor.paid)}</p></div></li>
          ))}
          {costs.length + vendors.length === 0 && <li className="py-3">No costs yet. Vendors you add are counted here too.</li>}
        </ul>
      </section>
      {open === "total" && <TotalSheet eventId={eventId} total={total} onClose={() => setOpen(null)} />}
      {open && open !== "total" && <CostSheet eventId={eventId} cost={open === "new" ? undefined : open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function TotalSheet({ eventId, total, onClose }: { eventId: string; total: number; onClose: () => void }) {
  const { busy, error, save } = useSave();
  return (
    <BottomSheet open onClose={onClose} title="Total budget">
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => { event.preventDefault(); const budgetTotal = Number(new FormData(event.currentTarget).get("total")); save(() => callApi(`/api/events/${eventId}/planner`, "PUT", { budgetTotal }), onClose); }}>
        <MoneyField label="Total budget (Rs.)" name="total" value={total} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save budget"}</Button>
      </form>
    </BottomSheet>
  );
}

function CostSheet({ eventId, cost, onClose }: { eventId: string; cost?: CostView; onClose: () => void }) {
  const { busy, error, save } = useSave();
  const url = `/api/events/${eventId}/planner/costs${cost ? `/${cost.id}` : ""}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    save(() => callApi(url, cost ? "PUT" : "POST", { ...values, estimated: Number(values.estimated), actual: Number(values.actual), paid: Number(values.paid) }), onClose);
  }
  return (
    <BottomSheet open onClose={onClose} title={cost ? "Edit cost" : "Add a cost"}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        <TextField label="What is it for?" name="title" maxLength={80} defaultValue={cost?.title} autoComplete="off" />
        <SelectField label="Category" name="category" defaultValue={cost?.category} options={COST_OPTIONS} />
        <MoneyField label="Estimated (Rs.)" name="estimated" value={cost?.estimated} />
        <MoneyField label="Actual (Rs.)" name="actual" value={cost?.actual} hint="Fill this in when you know the final price" />
        <MoneyField label="Paid so far (Rs.)" name="paid" value={cost?.paid} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save cost"}</Button>
        {cost && <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => { if (window.confirm("Remove this cost?")) save(() => callApi(url, "DELETE"), onClose); }}>Remove cost</Button>}
      </form>
    </BottomSheet>
  );
}
