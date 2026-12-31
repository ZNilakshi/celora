import type { Metadata } from "next";
import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Refunds" };

export default function RefundsPage() {
  return (
    <PolicyPage
      title="Refunds"
      intro="You can see your whole invitation before paying, so please check it first."
      sections={[
        { title: "Before you pay", points: ["Preview your invitation for free, as many times as you like.", "Check that the plan and add-ons match what you need. You can upgrade later, but not downgrade."] },
        { title: "If something is wrong with a payment", points: ["If we cannot match your receipt to a transfer, we mark the payment as rejected and tell you, so you can send it again.", "If you paid twice or paid too much, contact us with both receipts."] },
        { title: "When refunds are given", points: ["SKYLINE SOFTWARE has not yet set the refund conditions and time limits. They will be listed here before any payment is taken."] },
      ]}
    />
  );
}
