import { DataPage } from "@/components/ui/page";
import { formatDate } from "@/lib/invitation";
import { EVENT_STATUS_LABELS } from "@/lib/status";
import { adminCustomers } from "@/server/services/admin";
import { pageAdmin } from "@/server/session";

async function Customers() {
  const customers = await adminCustomers(await pageAdmin());
  if (customers.length === 0) return <p className="mt-5">No customers yet.</p>;
  return (
    <ul className="mt-5 grid gap-3">
      {customers.map((customer) => (
        <li key={customer.id} className="grid gap-x-8 gap-y-3 border border-line bg-paper p-5 md:grid-cols-2">
          <div className="min-w-0">
            <h2 className="text-xl wrap-break-word">{customer.name}</h2>
            <p className="wrap-anywhere">{customer.email}</p>
            <p>{customer.phone && `+${customer.phone}`}</p>
            <p className="text-ink-soft">Joined {formatDate(customer.joined, "en", { day: "numeric", month: "long", year: "numeric" })}</p>
          </div>
          <ul className="grid content-start gap-1">
            {customer.events.length === 0 && <li className="text-ink-soft">No invitations</li>}
            {customer.events.map((event) => <li key={event.id} className="wrap-break-word">{event.name}: <strong>{EVENT_STATUS_LABELS[event.status]}</strong></li>)}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function AdminCustomersPage() {
  return <DataPage><h1 className="text-4xl">Customers</h1><Customers /></DataPage>;
}
