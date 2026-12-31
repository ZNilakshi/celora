"use client";

import { useState, type FormEvent } from "react";
import { COST_OPTIONS, MoneyField } from "@/components/planner/budget";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button, buttonClass } from "@/components/ui/button";
import { SelectField, TextArea, TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { formatLkr } from "@/config/plans";
import { callApi } from "@/lib/api-client";
import type { VendorView } from "@/lib/planner";
import { whatsappLink } from "@/lib/whatsapp";

export function Vendors({ eventId, vendors }: { eventId: string; vendors: VendorView[] }) {
  const [open, setOpen] = useState<VendorView | "new" | null>(null);
  return (
    <div className="grid grid-cols-1 gap-5">
      <Button className="justify-self-start" onClick={() => setOpen("new")}>Add a vendor</Button>
      {vendors.length === 0 && <p>No vendors yet. Add the hall, photographer, florist and others as you book them.</p>}
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {vendors.map((vendor) => (
          <li key={vendor.id} className="grid min-w-0 grid-cols-1 content-start gap-3 border border-line bg-paper p-5">
            <div><h2 className="text-xl wrap-anywhere">{vendor.name}</h2><p className="text-ink-soft">{vendor.category}</p>{vendor.contact && <p className="wrap-anywhere">{vendor.contact}</p>}{vendor.phone && <p>+{vendor.phone}</p>}</div>
            <p>Cost {formatLkr(vendor.cost)}, paid {formatLkr(vendor.paid)}<br /><strong>{vendor.cost > vendor.paid ? `${formatLkr(vendor.cost - vendor.paid)} still to pay` : vendor.cost ? "Fully paid" : "No cost added yet"}</strong></p>
            {vendor.notes && <p className="wrap-anywhere whitespace-pre-line">{vendor.notes}</p>}
            <div className="flex flex-wrap gap-2">
              {vendor.phone && <><a href={`tel:+${vendor.phone}`} aria-label={`Call ${vendor.name}`} className={buttonClass("secondary")}>Call</a><a href={whatsappLink("", vendor.phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${vendor.name}`} className={buttonClass("secondary")}>WhatsApp</a></>}
              <Button variant="quiet" aria-label={`Edit ${vendor.name}`} onClick={() => setOpen(vendor)}>Edit</Button>
            </div>
          </li>
        ))}
      </ul>
      {open && <VendorSheet eventId={eventId} vendor={open === "new" ? undefined : open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function VendorSheet({ eventId, vendor, onClose }: { eventId: string; vendor?: VendorView; onClose: () => void }) {
  const { busy, error, save } = useSave();
  const url = `/api/events/${eventId}/planner/vendors${vendor ? `/${vendor.id}` : ""}`;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    save(() => callApi(url, vendor ? "PUT" : "POST", { ...values, cost: Number(values.cost), paid: Number(values.paid) }), onClose);
  }
  return (
    <BottomSheet open onClose={onClose} title={vendor ? "Edit vendor" : "Add a vendor"}>
      <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-4">
        <TextField label="Business name" name="name" maxLength={80} defaultValue={vendor?.name} autoComplete="off" />
        <SelectField label="Category" name="category" defaultValue={vendor?.category} options={COST_OPTIONS} />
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
