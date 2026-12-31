"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** Runs one action at a time and keeps its error message. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

/** Runs an action, then shows the new data. */
export function useSave() {
  const router = useRouter();
  const { busy, error, run } = useAction();
  const save = (action: () => Promise<unknown>, after?: () => void) => run(async () => {
    await action();
    after?.();
    router.refresh();
  });
  return { busy, error, save };
}

/** A tick box that changes at once and goes back if saving fails. */
export function useTick(saved: boolean, send: (value: boolean) => Promise<unknown>) {
  const [tick, setTick] = useState({ saved, shown: saved });
  // New data from the server wins.
  if (tick.saved !== saved) setTick({ saved, shown: saved });
  const { busy, error, save } = useSave();
  const change = (value: boolean) => {
    if (busy) return;
    setTick({ saved, shown: value });
    save(() => send(value).catch((problem) => {
      setTick({ saved, shown: saved });
      throw problem;
    }));
  };
  return { checked: tick.shown, busy, error, change };
}

export function ErrorText({ children }: { children: string | null }) {
  return children ? <p role="alert" className="font-medium text-danger">{children}</p> : null;
}
