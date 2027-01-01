import { TONES } from "@/components/account/package-parts";
import { PlaceTop } from "@/components/account/places";
import { box, Nothing } from "@/components/admin/parts";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { EVENT_STATUS_LABELS } from "@/lib/status";
import { adminCustomers } from "@/server/services/admin";
import { pageAdmin } from "@/server/session";

async function Customers() {
  const customers = await adminCustomers(await pageAdmin());
  if (customers.length === 0) return <Nothing>No customers yet.</Nothing>;
  return (
    <ul className="grid gap-3">
      {customers.map((customer) => (
        <li key={customer.id} className={`${box} grid grid-cols-1 gap-x-8 gap-y-3 p-5 md:grid-cols-2 md:items-center md:px-6`}>
          <div className="flex min-w-0 items-center gap-4">
            <div className="min-w-0"><h2 className="text-xl wrap-break-word">{customer.name}</h2><p className="wrap-anywhere text-ink-soft">{[customer.phone && `+${customer.phone}`, customer.email].filter(Boolean).join(", ")}</p></div>
          </div>
          <ul className="grid gap-1.5">
            {customer.events.length === 0 && <li className="text-ink-soft">No invitations</li>}
            {customer.events.map((event) => <li key={event.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><span className="min-w-0 wrap-anywhere">{event.name}</span><StatusBadge tone={TONES[event.status]}>{EVENT_STATUS_LABELS[event.status]}</StatusBadge></li>)}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function AdminCustomersPage() {
  return <DataPage><PlaceTop tone="white" title="Customers" /><Customers /></DataPage>;
}
