import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { DataPage } from "@/components/ui/page";
import { ORDER_STATUS_LABELS, type OrderStatus } from "@/lib/status";
import { adminOrders } from "@/server/services/admin";
import { pageAdmin } from "@/server/session";

const STATUSES: OrderStatus[] = ["submitted", "approved", "rejected"];

async function Orders({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const wanted = (await searchParams).status;
  const status = STATUSES.find((s) => s === wanted) ?? "submitted";
  const orders = await adminOrders(await pageAdmin(), status);
  return (
    <>
      <nav aria-label="Payment status" className="my-5 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} aria-current={s === status ? "page" : undefined} className="flex min-h-11 items-center border border-violet/25 bg-paper px-4 font-medium text-violet aria-[current=page]:bg-violet aria-[current=page]:text-ivory">{ORDER_STATUS_LABELS[s]}</Link>
        ))}
      </nav>
      <OrderList orders={orders} empty="No payments here." />
    </>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return <DataPage><h1 className="text-4xl">Payments</h1><Orders searchParams={searchParams} /></DataPage>;
}
