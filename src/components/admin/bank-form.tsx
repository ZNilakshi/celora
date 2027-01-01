"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextField } from "@/components/ui/field";
import { ErrorText, useAction } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";

type Bank = { bankName: string; branch: string; accountName: string; accountNumber: string };

export function BankForm({ bank }: { bank: Bank | null }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  return (
    <Card className="w-full max-w-lg">
      <form className="grid gap-5" onChange={() => setSaved(false)} onSubmit={(event) => {
        event.preventDefault();
        const input = Object.fromEntries(new FormData(event.currentTarget));
        run(async () => {
          await callApi("/api/admin/bank", "PUT", input);
          setSaved(true);
          router.refresh();
        });
      }}>
        <TextField label="Bank" name="bankName" defaultValue={bank?.bankName} maxLength={80} required />
        <TextField label="Branch" name="branch" defaultValue={bank?.branch} maxLength={80} required />
        <TextField label="Account name" name="accountName" defaultValue={bank?.accountName} maxLength={120} required />
        <TextField label="Account number" name="accountNumber" defaultValue={bank?.accountNumber} inputMode="numeric" maxLength={30} required />
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save bank details"}</Button>
        <p role="status" className="empty:hidden">{saved && "Saved. Customers see these details now."}</p>
      </form>
    </Card>
  );
}
