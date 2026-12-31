import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { formatLkr } from "@/config/plans";
import { formatDate } from "@/lib/invitation";
import { adminOrders, adminOverview } from "@/server/services/admin";
import { getBankDetails } from "@/server/services/settings";
import { pageAdmin } from "@/server/session";

async function Overview() {
  const admin = await pageAdmin();
  const [overview, waiting, bank] = await Promise.all([adminOverview(admin), adminOrders(admin, "submitted"), getBankDetails()]);
  const totals = [["Payments to check", overview.waiting], ["Customers", overview.customers], ["Live invitations", overview.published], ["Approved payments", formatLkr(overview.received)]];
  return (
    <div className="grid gap-10">
      <div>
        <h1 className="text-4xl">Overview</h1>
        <dl className="mt-5 grid grid-cols-2 divide-line border-y border-line lg:grid-cols-4 lg:divide-x">
          {totals.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end px-2 py-4 lg:px-5"><dt className="text-ink-soft">{label}</dt><dd className="font-display text-3xl">{value}</dd></div>
          ))}
        </dl>
      </div>
      {overview.messages > 0 && <ButtonLink href="/admin/messages" variant="secondary" className="justify-self-start">{overview.messages === 1 ? "1 message to answer" : `${overview.messages} messages to answer`}</ButtonLink>}
      {overview.designs > 0 && <ButtonLink href="/admin/designs" variant="secondary" className="justify-self-start">{overview.designs === 1 ? "1 design to work on" : `${overview.designs} designs to work on`}</ButtonLink>}
      {overview.albums > 0 && <ButtonLink href="/admin/albums" variant="secondary" className="justify-self-start">{overview.albums === 1 ? "1 photo website to answer" : `${overview.albums} photo websites to answer`}</ButtonLink>}
      {!bank && (
        <Card className="grid justify-items-start gap-3 border-indigo">
          <h2 className="text-2xl">Add your bank details first</h2>
          <p>Customers cannot pay until your account number is on the payment page.</p>
          <ButtonLink href="/admin/settings">Add bank details</ButtonLink>
        </Card>
      )}
      <section>
        <h2 className="mb-4 text-2xl">Payments to check</h2>
        <OrderList orders={waiting} empty="Nothing is waiting. New bank slips appear here." />
      </section>
      {overview.activity.length > 0 && (
        <section>
          <h2 className="mb-2 text-2xl">Recent activity</h2>
          <ul className="divide-y divide-line">
            {overview.activity.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-4 py-2">
                <span>{item.text} {item.orderId && <Link className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4" href={`/admin/orders/${item.orderId}`}>See it</Link>}</span>
                <span className="text-ink-soft">{item.by}, {formatDate(item.at, "en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function AdminPage() {
  return <DataPage><Overview /></DataPage>;
}
