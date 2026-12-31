"use client";

import { useEffect, useState } from "react";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { ErrorText, useSave } from "@/components/ui/submit";
import { inviteUrl, MAX_ADDRESS, toAddress } from "@/lib/address";
import { callApi } from "@/lib/api-client";

type Check = { address: string; available: boolean; reason: string | null; ideas: string[] };

export function EditLinkButton({ eventId, address, idea, name }: { eventId: string; address?: string; idea?: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" aria-label={`Edit the link for ${name}`} onClick={() => setOpen(true)}>Edit link</Button>
      {open && <EditLinkSheet eventId={eventId} current={address} start={idea ?? address ?? ""} onClose={() => setOpen(false)} />}
    </>
  );
}

function EditLinkSheet({ eventId, current, start, onClose }: { eventId: string; current?: string; start: string; onClose: () => void }) {
  const [value, setValue] = useState(start);
  const [check, setCheck] = useState<Check | null>(null);
  const [offline, setOffline] = useState(false);
  const { busy, error, save } = useSave();
  const address = value.replace(/-$/, "");
  const result = check?.address === address ? check : null;
  const same = address === current;

  // Asks a moment after the last key, and ignores answers for older text.
  useEffect(() => {
    if (!address || same) return;
    let old = false;
    const timer = setTimeout(async () => {
      try {
        const answer = await callApi<Omit<Check, "address">>(`/api/events/${eventId}/address`, "POST", { address });
        if (!old) { setCheck({ address, ...answer }); setOffline(false); }
      } catch {
        if (!old) setOffline(true);
      }
    }, 400);
    return () => { old = true; clearTimeout(timer); };
  }, [address, same, eventId]);

  return (
    <BottomSheet open onClose={onClose} title="Edit link">
      <form noValidate className="grid grid-cols-1 gap-4" onSubmit={(event) => { event.preventDefault(); if (address && !same) save(() => callApi(`/api/events/${eventId}/address`, "PUT", { address }), onClose); }}>
        <TextField label="Name in your link" value={value} maxLength={MAX_ADDRESS} autoComplete="off" autoCapitalize="none" spellCheck={false} hint="Small letters, numbers and dashes" onChange={(event) => setValue(toAddress(event.target.value))} />
        {address && <p className="bg-mist p-3 font-semibold break-all">{inviteUrl(window.location.origin, address)}</p>}
        <div role="status" className="grid gap-2">
          {same ? <p>This is your link now.</p>
            : !address ? null
            : offline ? <p className="text-danger">We could not check this name. Check your internet and try again.</p>
            : !result ? <p className="text-ink-soft">Checking…</p>
            : result.available ? <p className="font-semibold text-violet">Available</p>
            : <p className="font-semibold text-danger">{result.reason}</p>}
        </div>
        {result && result.ideas.length > 0 && (
          <div className="grid grid-cols-1 gap-2"><p>These are available:</p>{result.ideas.map((idea) => <button key={idea} type="button" onClick={() => setValue(idea)} className="min-h-11 border border-violet/35 bg-white px-4 py-2 text-left font-semibold break-all text-violet hover:border-violet">{idea}</button>)}</div>
        )}
        <p className="text-ink-soft">Links you already sent keep working. A simple name is easier to guess, so anyone who guesses it can open the invitation. They cannot see your guests or replies.</p>
        <ErrorText>{error}</ErrorText>
        <Button type="submit" disabled={busy || same || !result?.available}>{busy ? "Saving…" : "Save link"}</Button>
      </form>
    </BottomSheet>
  );
}
