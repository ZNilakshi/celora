"use client";

import { useSyncExternalStore } from "react";
import { timeLeft } from "@/lib/invitation";
import type { Labels } from "@/lib/labels";

const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
};
const nowInSeconds = () => Math.floor(Date.now() / 1000);

export function Countdown({ startsAt, labels, className = "", cellClassName = "" }: {
  startsAt: string;
  labels: Pick<Labels, "days" | "hours" | "minutes" | "seconds" | "celebrated">;
  className?: string;
  cellClassName?: string;
}) {
  const now = useSyncExternalStore(subscribe, nowInSeconds, () => null);
  const left = now === null ? undefined : timeLeft(startsAt, now * 1000);
  if (left === null) return <p className="font-display text-2xl">{labels.celebrated}</p>;

  return (
    <dl role="timer" className={`grid grid-cols-4 ${className}`}>
      {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
        <div key={unit} className={`flex flex-col-reverse items-center ${cellClassName}`}>
          <dt className="text-sm">{labels[unit]}</dt>
          <dd className="font-display text-3xl tabular-nums">{left ? left[unit] : "–"}</dd>
        </div>
      ))}
    </dl>
  );
}
