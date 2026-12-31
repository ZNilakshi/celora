"use client";

import { Button } from "@/components/ui/button";
import { ErrorText, useSave } from "@/components/ui/submit";
import { callApi } from "@/lib/api-client";

export function HandledButton({ id, handled }: { id: string; handled: boolean }) {
  const { busy, error, save } = useSave();
  return <><Button variant={handled ? "quiet" : "primary"} disabled={busy} onClick={() => save(() => callApi(`/api/admin/messages/${id}`, "PUT", { handled: !handled }))}>{handled ? "Open again" : "Mark as answered"}</Button><ErrorText>{error}</ErrorText></>;
}
