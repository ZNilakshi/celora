import { Nothing, Row } from "@/components/admin/parts";
import { formatLkr } from "@/config/plans";
import { formatDate } from "@/lib/invitation";
import type { adminOrders } from "@/server/services/admin";

export function OrderList({ orders, empty }: { orders: Awaited<ReturnType<typeof adminOrders>>; empty: string }) {
  if (orders.length === 0) return <Nothing>{empty}</Nothing>;
  return (
    <ul className="grid gap-3">
      {orders.map((order) => (
        <Row key={order.id} href={`/admin/orders/${order.id}`} name={order.customer.name} side={<span className="sm:text-right"><span className="block font-display text-2xl">{formatLkr(order.amount)}</span><span className="text-ink-soft">{formatDate(order.createdAt, "en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span></span>}>
          {order.event}
        </Row>
      ))}
    </ul>
  );
}
