import Link from "next/link";
import { formatLkr } from "@/config/plans";
import { formatDate } from "@/lib/invitation";
import type { adminOrders } from "@/server/services/admin";

export function OrderList({ orders, empty }: { orders: Awaited<ReturnType<typeof adminOrders>>; empty: string }) {
  if (orders.length === 0) return <p className="border border-dashed border-indigo px-5 py-8 text-center">{empty}</p>;
  return (
    <ul className="grid gap-3">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/admin/orders/${order.id}`} className="grid gap-x-6 gap-y-1 border border-line bg-paper px-5 py-4 hover:border-violet sm:grid-cols-[1fr_auto]">
            <span className="min-w-0"><strong className="block wrap-break-word">{order.customer.name}</strong><span className="wrap-break-word">{order.event}</span></span>
            <span className="sm:text-right"><span className="block font-display text-xl text-violet">{formatLkr(order.amount)}</span><span className="text-ink-soft">{order.planName}, {formatDate(order.createdAt, "en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
