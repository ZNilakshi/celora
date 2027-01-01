import type { ReactNode } from "react";

/** Envelope art. The parent decides when it is open. */
export function Envelope({ guestName, forLabel, seal, card, open }: {
  guestName: string;
  forLabel: string;
  seal: ReactNode;
  card: ReactNode;
  open: boolean;
}) {
  return (
    <span className="envelope" data-open={open} suppressHydrationWarning>
      <span className="env-back" />
      <span className="env-card">{card}</span>
      <span className="env-pocket">
        <span className="env-name">
          <span className="text-sm opacity-85">{forLabel}</span>
          <span className="line-clamp-2 font-display text-xl break-words">{guestName}</span>
        </span>
      </span>
      <span className="env-flap">
        <span className="face face-inside" />
        <span className="face" />
        <span className="env-seal">{seal}</span>
      </span>
    </span>
  );
}
