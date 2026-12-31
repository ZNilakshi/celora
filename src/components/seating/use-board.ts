"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { callApi } from "@/lib/api-client";
import { applySeats, undoTo, type Seating } from "@/lib/seating";

type Step = { before: Seating; key?: string };
type Options = { /** Shows the result at once, before it is saved. */ next?: (now: Seating) => Seating; /** Steps in a row with the same key are undone together. */ key?: string };

/** The seating chart on screen. Changes show at once, are saved one after another, and can be undone. */
export function useBoard(eventId: string, saved: Seating) {
  const router = useRouter();
  const [board, setBoard] = useState({ saved, shown: saved });
  const [waiting, setWaiting] = useState(0);
  const [refreshing, startRefresh] = useTransition();
  const [past, setPast] = useState<Step[]>([]);
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const open = useRef(0);
  // New data from the server wins, unless something is still being saved.
  if (board.saved !== saved) setBoard({ saved, shown: waiting > 0 ? board.shown : saved });

  function send<T>(work: () => Promise<T>, next?: Options["next"]) {
    setNote(null);
    if (next) setBoard((now) => ({ ...now, shown: next(now.shown) }));
    setWaiting((count) => count + 1);
    open.current += 1;
    const done = queue.current.then(work);
    queue.current = done.catch(() => {});
    return done.finally(() => {
      setWaiting((count) => count - 1);
      open.current -= 1;
      if (open.current === 0) startRefresh(() => router.refresh());
    });
  }
  const failed = (problem: unknown) => {
    setBoard((now) => ({ ...now, shown: now.saved }));
    setNote({ text: problem instanceof Error ? problem.message : "Something went wrong. Please try again.", bad: true });
  };

  /** For forms: tells the form when saving fails, so it can show why. */
  async function save<T>(work: () => Promise<T>, { next, key }: Options = {}) {
    const step: Step = { before: board.shown, key };
    setPast((steps) => (key && steps.at(-1)?.key === key ? steps : [...steps.slice(-29), step]));
    try {
      return await send(work, next);
    } catch (problem) {
      setPast((steps) => steps.filter((item) => item !== step));
      throw problem;
    }
  }
  /** For drags and taps: a problem shows on the page, and everything goes back. */
  const change = (work: () => Promise<unknown>, options: Options) => { save(work, options).catch(failed); };

  function undo() {
    const step = past.at(-1);
    if (!step) return;
    setPast(past.slice(0, -1));
    const steps = undoTo(step.before, board.shown);
    if (!Object.values(steps).some((list) => list.length > 0)) return;
    send(() => callApi<{ left: number }>(`/api/events/${eventId}/seating`, "PUT", steps), (now) => ({ tables: step.before.tables, areas: step.before.areas, guests: applySeats(now.guests, steps.guests) }))
      .then(({ left }) => { if (left > 0) setNote({ text: `${left} ${left === 1 ? "guest" : "guests"} no longer fit there, so they have no table now.`, bad: true }); }, failed);
  }

  const settled = waiting === 0 && !refreshing;
  return { shown: board.shown, change, save, undo, canUndo: past.length > 0 && settled, note, setNote };
}
export type Board = ReturnType<typeof useBoard>;
