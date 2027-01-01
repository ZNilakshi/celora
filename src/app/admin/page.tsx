import Link from "next/link";
import { Flower } from "@/components/account/flower";
import { OrderList } from "@/components/admin/order-list";
import { box } from "@/components/admin/parts";
import { ButtonLink } from "@/components/ui/button";
import { DataPage } from "@/components/ui/page";
import { formatLkr } from "@/config/plans";
import { formatDate } from "@/lib/invitation";
import { adminOrders, adminOverview } from "@/server/services/admin";
import { getBankDetails } from "@/server/services/settings";
import { pageAdmin } from "@/server/session";

async function Overview() {
  const admin = await pageAdmin();
  const [overview, waiting, bank] = await Promise.all([adminOverview(admin), adminOrders(admin, "submitted"), getBankDetails()]);
  const todo: [string, number, string][] = [["Payments", overview.waiting, "/admin/orders"], ["Designs", overview.designs, "/admin/designs"], ["Photo websites", overview.albums, "/admin/albums"], ["Messages", overview.messages, "/admin/messages"]];
  const all = todo.reduce((sum, [, count]) => sum + count, 0);
  return (
    <div className="grid grid-cols-1 gap-10">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#fbeebb] px-6 py-8 md:px-12 md:py-12">
        <Flower kind="bouquet" className="absolute -right-12 -bottom-28 -z-10 h-80 max-sm:opacity-60 md:right-8 md:-bottom-44 md:h-136" />
        <h1 className="text-[clamp(2.4rem,5vw,4.25rem)] leading-none!">Hello, {admin.name}</h1>
        <p className="mt-3 text-lg">{all === 0 ? "Everything is done." : all === 1 ? "1 thing waits for you." : `${all} things wait for you.`}</p>
        <dl className="mt-8 flex max-w-xl flex-wrap gap-x-10 gap-y-4">
          {[["Received", formatLkr(overview.received)], ["Live invitations", overview.published], ["Customers", overview.customers]].map(([label, value]) => <div key={label} className="flex flex-col-reverse"><dt>{label}</dt><dd className="font-display text-3xl md:text-4xl">{value}</dd></div>)}
        </dl>
      </section>
      {!bank && (
        <section className={`${box} flex flex-wrap items-center gap-4 p-5 md:px-7`}>
          <div className="min-w-0 flex-1 basis-60"><h2 className="text-2xl">Add your bank details first</h2><p>Customers cannot pay until your account number is on the payment page.</p></div>
          <ButtonLink href="/admin/settings">Add bank details</ButtonLink>
        </section>
      )}
      <nav aria-label="To do">
        <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
          {todo.map(([label, count, href]) => (
            <li key={href}><Link href={href} className={`${box} grid h-full content-start gap-1 p-5 transition-colors hover:border-violet md:p-6 ${count ? "" : "text-ink-soft"}`}><span className="font-display text-5xl leading-none md:text-6xl">{count}</span><span className="mt-2 text-lg leading-tight font-medium">{label}</span></Link></li>
          ))}
        </ul>
      </nav>
      {waiting.length > 0 && <section><h2 className="mb-4 text-3xl">Payments to check</h2><OrderList orders={waiting} empty="" /></section>}
      {overview.activity.length > 0 && (
        <section>
          <h2 className="mb-4 text-3xl">Lately</h2>
          <ul className={`${box} divide-y divide-line/70 px-5 md:px-7`}>
            {overview.activity.map((item) => {
              const line = <><span className="min-w-0 wrap-anywhere">{item.text}</span><span className="text-ink-soft">{formatDate(item.at, "en", { day: "numeric", month: "short" })}</span></>;
              const row = "flex min-h-13 flex-wrap items-center justify-between gap-x-4 py-2.5";
              return <li key={item.id}>{item.orderId ? <Link href={`/admin/orders/${item.orderId}`} className={`${row} underline-offset-4 hover:underline`}>{line}</Link> : <div className={row}>{line}</div>}</li>;
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function AdminPage() {
  return <DataPage><Overview /></DataPage>;
}
