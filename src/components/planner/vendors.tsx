"use client";

import { useState, type FormEvent } from "react";
import { COST_OPTIONS, MoneyField } from "@/components/planner/budget";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { formatLkr } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import type { CoupleEvent } from "@/lib/event-types";
import { SERVICES, servicesFor, type VendorView } from "@/lib/planner";
import { whatsappLink } from "@/lib/whatsapp";

type Opened = VendorView | { add: string; name?: string };

export function Vendors({ eventId, type, venue, vendors }: { eventId: string; type: CoupleEvent; /** Written in the invitation. */ venue: string; vendors: VendorView[] }) {
  const [open, setOpen] = useState<Opened | null>(null);
  const all = servicesFor(type).filter((item) => item.hire);
  const toFind = all.filter((item) => !vendors.some((vendor) => vendor.role === item.key));
  return (
    <div className="grid grid-cols-1 gap-10">
      {vendors.length > 0 && (
        <section aria-label="Your vendors">
          <h2 className="mb-3 text-2xl">Your vendors</h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {vendors.map((vendor) => {
              const role = SERVICES.find((item) => item.key === vendor.role);
              return (
                <li key={vendor.id} className="grid min-w-0 grid-cols-1 content-start gap-4 rounded-3xl border border-line bg-white p-5 md:p-7">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1"><h3 className="text-xl wrap-anywhere">{vendor.name}</h3><p className="text-ink-soft">{role?.label ?? vendor.category}</p></div>
                    <Button variant="quiet" aria-label={`Edit ${vendor.name}`} onClick={() => setOpen(vendor)}>Edit</Button>
                  </div>
                  <p>{vendor.cost > 0 && <>Cost {formatLkr(vendor.cost)}, paid {formatLkr(vendor.paid)}<br /></>}<strong>{vendor.cost > vendor.paid ? `${formatLkr(vendor.cost - vendor.paid)} still to pay` : vendor.cost ? "Fully paid" : "No cost added yet"}</strong></p>
                  {(vendor.contact || vendor.notes) && <p className="wrap-anywhere whitespace-pre-line">{[vendor.contact, vendor.notes].filter(Boolean).join("\n")}</p>}
                  {vendor.phone && <div className="flex flex-wrap gap-2"><a href={`tel:+${vendor.phone}`} aria-label={`Call ${vendor.name}`} className={buttonClass("secondary")}>Call</a><a href={whatsappLink("", vendor.phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${vendor.name}`} className={buttonClass("secondary")}>WhatsApp</a></div>}
                </li>
              );
            })}
          </ul>
        </section>
      )}
      <section aria-label="Vendors to find">
        {toFind.length > 0 && <>
          <h2 className="text-2xl">{vendors.length ? "Still to find" : `Who you need for the ${type}`}</h2>
          <p className="mt-1 mb-4">{all.length - toFind.length} of {all.length} found. When you book one, tap it and write their name.</p>
          <ul className="mb-6 rounded-3xl border border-line bg-white px-5 sm:columns-2 sm:gap-12 md:px-7">
            {toFind.map((item) => (
              <li key={item.key} className="break-inside-avoid border-b border-line max-sm:last:border-0">
                <button type="button" aria-label={`Add: ${item.label}`} onClick={() => setOpen({ add: item.key, name: item.key === "venue" ? venue : "" })} className="group flex min-h-15 w-full items-center justify-between gap-3 text-left text-lg"><span>{item.label}</span><span className="text-base text-ink-soft underline underline-offset-4 group-hover:text-ink">Add</span></button>
              </li>
            ))}
          </ul>
        </>}
        <Button variant={toFind.length ? "secondary" : "primary"} onClick={() => setOpen({ add: "" })}>Add a vendor</Button>
      </section>
      {open && <VendorSheet eventId={eventId} type={type} vendor={"add" in open ? undefined : open} start={"add" in open ? open : undefined} onClose={() => setOpen(null)} />}
    </div>
  );
}

function VendorSheet({ eventId, type, vendor, start, onClose }: { eventId: string; type: CoupleEvent; vendor?: VendorView; /** What a new one is for. */ start?: { add: string; name?: string }; onClose: () => void }) {
  const [role, setRole] = useState(vendor ? vendor.role ?? "" : start?.add ?? "");
  const service = SERVICES.find((item) => item.key === role);
  const roles = SERVICES.filter((item) => item.hire && (item.share[type] > 0 || item.key === role));
  const { busy, error, save } = useSave();
  const url = `/api/events/${eventId}/planner/vendors${vendor ? `/${vendor.id}` : ""}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    save(() => callApi(url, vendor ? "PUT" : "POST", { category: service?.category, ...values, cost: Number(values.cost), paid: Number(values.paid) }), onClose);
  }
  return (
    <BottomSheet open onClose={onClose} title={vendor ? "Edit vendor" : start?.add && service ? service.label : "Add a vendor"}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        <TextField label="Business name" name="name" maxLength={80} defaultValue={vendor?.name ?? start?.name} autoComplete="off" />
        <SelectField label="What they do" name="role" value={role} onChange={(event) => setRole(event.target.value)} options={[...roles.map(({ key, label }) => [key, label] as const), ["", "Something else"]]} />
        {!role && <SelectField label="Category" name="category" defaultValue={vendor?.category} options={COST_OPTIONS} />}
        <TextField label="Contact person (optional)" name="contact" maxLength={80} defaultValue={vendor?.contact} autoComplete="off" />
        <TextField label="Phone (optional)" name="phone" type="tel" defaultValue={vendor?.phone && `+${vendor.phone}`} autoComplete="off" />
        <div className="grid grid-cols-2 gap-4"><MoneyField label="Cost (Rs.)" name="cost" value={vendor?.cost} /><MoneyField label="Paid (Rs.)" name="paid" value={vendor?.paid} /></div>
        <TextArea label="Notes (optional)" name="notes" maxLength={500} defaultValue={vendor?.notes} />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save vendor"}</Button>
        {vendor && <Button variant="quiet" className="text-danger" disabled={busy} onClick={() => { if (window.confirm(`Remove ${vendor.name}?`)) save(() => callApi(url, "DELETE"), onClose); }}>Remove vendor</Button>}
      </form>
    </BottomSheet>
  );
}
