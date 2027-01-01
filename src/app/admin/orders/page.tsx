import Link from "next/link";
import { PlaceTop } from "@/components/account/places";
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
      <nav aria-label="Payment status" className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`} aria-current={s === status ? "page" : undefined} className="flex min-h-11 items-center rounded-full px-3 font-medium whitespace-nowrap text-ink-soft aria-[current=page]:bg-(--sun) aria-[current=page]:font-semibold aria-[current=page]:text-violet-deep sm:px-5">{ORDER_STATUS_LABELS[s]}</Link>
        ))}
      </nav>
      <OrderList orders={orders} empty="No payments here." />
    </>
  );
}

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return <DataPage><PlaceTop title="Payments" /><Orders searchParams={searchParams} /></DataPage>;
}
