"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";

export function ReviewForm({ orderId, amount }: { orderId: string; amount: string }) {
  const router = useRouter();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const { busy, error, run } = useAction();
  const send = (body: object) => run(async () => {
    try {
      await callApi(`/api/admin/orders/${orderId}`, "POST", body);
    } finally {
      router.refresh(); // also shows the result when another admin was first
    }
  });

  return (
    <div className="grid gap-4">
      {rejecting ? (
        <form className="grid gap-4" onSubmit={(event) => { event.preventDefault(); send({ decision: "reject", reason }); }}>
          <TextArea label="Why can't you accept it?" hint="The customer sees this message" required maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Reject payment"}</Button>
            <Button variant="secondary" disabled={busy} onClick={() => setRejecting(false)}>Back</Button>
          </div>
        </form>
      ) : (
        <>
          <p>Check that {amount} has reached your bank account, not only that the slip looks right.</p>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy} onClick={() => window.confirm(`Has ${amount} reached your bank account? The customer can publish as soon as you approve.`) && send({ decision: "approve" })}>{busy ? "Approving…" : "Approve payment"}</Button>
            <Button variant="secondary" disabled={busy} onClick={() => setRejecting(true)}>Reject</Button>
          </div>
        </>
      )}
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
