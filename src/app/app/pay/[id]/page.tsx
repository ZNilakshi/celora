import Link from "next/link";
import { redirect } from "next/navigation";
import { PublishButton } from "@/components/account/event-actions";
import { InvitationRow, joinableOptions, notCovered, packageTypes, publishLabel, sharesDesign, waitsForDesign } from "@/components/account/package-parts";
import { PlaceTop } from "@/components/account/places";
import { PlanCard } from "@/components/account/plan-card";
import { PayForm } from "@/components/account/pay-form";
import { AddSecondCard } from "@/components/account/second-invitation";
import { Card } from "@/components/ui/card";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { formatLkr } from "@/config/plans";
import { coupleNames, eventLabel, otherType } from "@/lib/draft";
import { EVENT_KINDS } from "@/lib/event-types";
import { formatDate } from "@/lib/invitation";
import { ORDER_STATUS_LABELS } from "@/lib/status";
import { quote } from "@/lib/pricing";
import { orNotFound } from "@/server/page-data";
import { joinableEvents, ownPackage, packageView } from "@/server/services/events";
import { eventOrders, orderView } from "@/server/services/orders";
import { getBankDetails } from "@/server/services/settings";
import { pageUser } from "@/server/session";

const ORDER_TONES = { submitted: "wait", approved: "good", rejected: "bad" } as const;

async function Pay({ params }: Pick<PageProps<"/app/pay/[id]">, "params">) {
  const { id } = await params;
  const user = await pageUser();
  const { main, second } = await orNotFound(ownPackage(user, id));
  if (main.id !== id) redirect(`/app/pay/${main.id}`); // both invitations share one payment page
  const [orders, bank, drafts] = await Promise.all([eventOrders(user, main.id), getBankDetails(), second ? [] : joinableEvents(user, main.draft)]);
  const payments = orders.map(orderView);
  const waiting = payments.find((p) => p.status === "submitted");
  const pack = packageView(main, second, waiting?.planId);
  const event = pack.main;
  const { group } = EVENT_KINDS[event.draft.eventType];
  const paid = { planId: event.planId, guestGallery: event.guestGallery, paidAmount: event.paidAmount };
  const contact = { name: user.name, phone: user.phone };
  const publish = publishLabel(pack);
  const secondType = otherType(event.draft.eventType) ?? "";
  const joinable = joinableOptions(drafts.map((draft) => ({ id: draft.id, draft: draft.draft })));

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <PlaceTop title="Pay and publish"><p className="wrap-break-word">{coupleNames(event.draft)}, {packageTypes(pack)}</p></PlaceTop>

      {publish && (
        <Card className="grid justify-items-start gap-4">
          <h2 className="text-2xl">{pack.toPublish.length ? "Ready to publish" : "You have new changes"}</h2>
          <p>{pack.toPublish.length ? "Your payment is approved. Publishing gives you a link to share for each invitation." : "Guests see them after you update."}</p>
          <PublishButton eventId={event.id} label={publish} />
        </Card>
      )}
      {(pack.isPaid || pack.second) && (
        <Card>
          <h2 className="text-2xl">{!pack.second ? "Your invitation" : pack.planCoversBoth ? "One payment, both invitations" : "Your invitations"}</h2>
          <ul className="mt-2 divide-y divide-line">{pack.events.map((item) => <InvitationRow key={item.id} event={item} note={notCovered(pack, item)} sharesDesign={sharesDesign(pack, item)} waitsForDesign={waitsForDesign(pack, item)} />)}</ul>
        </Card>
      )}
      {pack.canAddSecond && <AddSecondCard eventId={event.id} type={secondType} joinable={joinable} />}
      {event.status === "rejected" && payments[0]?.reason && (
        <div role="alert" className="border border-danger bg-paper p-5">
          <h2 className="text-2xl">We could not accept your bank slip</h2>
          <p className="mt-2">Reason: <strong>{payments[0].reason}</strong></p>
          <p className="mt-1">Please check your payment and send the slip again below.</p>
        </div>
      )}

      {/* Only the chosen plan. It is changed on Home, or here in its own window. */}
      {waiting ? null : <PlanCard type={eventLabel(event.draft).toLowerCase()} eventId={event.id} plan={event.plan} options={event.planOptions} paidPlanId={event.planId} contact={contact} />}
      {waiting ? (
        <Card className="grid gap-2">
          <h2 className="text-2xl">We are checking your payment</h2>
          <p>We have your bank slip for {formatLkr(waiting.amount)} ({waiting.planName}). This page changes when it is approved. There is nothing else to do now.</p>
        </Card>
      ) : quote(group, paid, event.plan.id, true) && (
        <PayForm
          key={`${payments.length}-${event.plan.id}`}
          plan={event.plan}
          eventId={event.id}
          paid={paid}
          bank={bank}
          hasSecond={Boolean(second)}
          secondType={secondType}
          joinable={joinable}
          group={group}
          suggestedReference={`WV-${event.id.slice(-6).toUpperCase()}`}
        />
      )}

      {payments.length > 0 && (
        <section>
          <h2 className="text-2xl">Your payments</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {payments.map((payment) => (
              <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                <span>{formatDate(payment.createdAt, "en", { day: "numeric", month: "long", year: "numeric" })}, {payment.planName}, {formatLkr(payment.amount)}</span>
                <span className="flex items-center gap-3">
                  <Link href={`/api/orders/${payment.id}/receipt`} prefetch={false} target="_blank" className="flex min-h-11 items-center underline underline-offset-4">Bank slip</Link>
                  <StatusBadge tone={ORDER_TONES[payment.status]}>{ORDER_STATUS_LABELS[payment.status]}</StatusBadge>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default function PayEventPage({ params }: PageProps<"/app/pay/[id]">) {
  return <DataPage><Pay params={params} /></DataPage>;
}
