import { ReviewForm } from "@/components/admin/review-form";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { formatLkr } from "@/config/plans";
import { formatDate } from "@/lib/invitation";
import { ORDER_STATUS_LABELS } from "@/lib/status";
import { whatsappLink } from "@/lib/whatsapp";
import { orNotFound } from "@/server/page-data";
import { adminOrder } from "@/server/services/admin";
import { pageAdmin } from "@/server/session";

async function Review({ params }: Pick<PageProps<"/admin/orders/[id]">, "params">) {
  const { id } = await params;
  const order = await orNotFound(adminOrder(await pageAdmin(), id));
  const slip = `/api/orders/${order.id}/receipt`;
  const when = (iso: string) => formatDate(iso, "en", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });
  const details = [
    ["Plan", `${order.planName}${order.guestGallery ? ", with guest gallery" : ""}`],
    ["Invitation", order.event],
    ["Reference on the slip", order.reference || "None given"],
    ["Sent", when(order.createdAt)],
    ["Email", order.customer.email],
    ["Phone", order.customer.phone && `+${order.customer.phone}`],
  ];
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
      <div className="grid content-start gap-6">
        <div>
          <StatusBadge tone={order.status === "approved" ? "good" : order.status === "rejected" ? "bad" : "wait"}>{ORDER_STATUS_LABELS[order.status]}</StatusBadge>
          <h1 className="mt-3 text-4xl wrap-break-word">{order.customer.name}</h1>
          <p className="mt-1 font-display text-3xl text-violet">{formatLkr(order.amount)}</p>
          {order.totalAfter !== order.amount && <p className="text-ink-soft">An upgrade. Their total becomes {formatLkr(order.totalAfter)}.</p>}
        </div>
        <Card>
          <dl className="grid gap-4 sm:grid-cols-2">
            {details.map(([term, detail]) => <div key={term} className="min-w-0"><dt className="text-ink-soft">{term}</dt><dd className="font-semibold wrap-anywhere">{detail || "None"}</dd></div>)}
          </dl>
          {order.customer.phone && <a className={buttonClass("secondary", "mt-5")} target="_blank" rel="noopener noreferrer" href={whatsappLink(`Hello ${order.customer.name}, this is WedVibe about your payment.`, order.customer.phone)}>Message on WhatsApp</a>}
        </Card>
        <Card>
          {order.status === "submitted" ? <ReviewForm orderId={order.id} amount={formatLkr(order.amount)} /> : (
            <>
              <p>{ORDER_STATUS_LABELS[order.status]}{order.reviewer && ` by ${order.reviewer}`}{order.reviewedAt && `, ${when(order.reviewedAt)}`}</p>
              {order.reason && <p className="mt-2">Reason: {order.reason}</p>}
            </>
          )}
        </Card>
      </div>
      <section>
        <h2 className="mb-3 text-2xl">Bank slip</h2>
        {order.receiptType?.startsWith("image/") ? (
          // eslint-disable-next-line @next/next/no-img-element -- private file, must not go through the image cache
          <img src={slip} alt={`Bank slip from ${order.customer.name}`} className="w-full border border-line bg-white" />
        ) : <p>This slip is a PDF file.</p>}
        <a href={slip} target="_blank" rel="noopener" className={buttonClass("secondary", "mt-4")}>Open the bank slip</a>
      </section>
    </div>
  );
}

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return <DataPage><Review params={params} /></DataPage>;
}
