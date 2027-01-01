import type { CSSProperties, ReactNode } from "react";
import { EnvelopeGate } from "@/components/invitation/envelope-gate";
import { Closing } from "@/components/invitation/more";
import { lettersOf } from "@/components/invitation/fonts";
import { MusicButton } from "@/components/invitation/music-button";
import type { InvitationData } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";

/** Colours a template gives to the shared parts. */
export type InvitationColours = Record<
  | "--inv-gate" | "--inv-gate-ink" | "--inv-button" | "--inv-button-ink" | "--inv-radius"
  | "--env-paper" | "--env-flap" | "--env-liner" | "--env-ink" | "--env-card" | "--env-card-ink",
  string
>;

export function InvitationShell({ data, colours, seal, card, backdrop, className, extra, children }: {
  data: InvitationData;
  colours: InvitationColours;
  seal: ReactNode;
  card: ReactNode;
  backdrop?: ReactNode;
  className: string;
  extra?: ReactNode;
  children: ReactNode;
}) {
  const labels = LABELS[data.language];
  const letters = lettersOf(data.lettering);
  return (
    <div lang={data.language} style={{ ...colours, ...letters.style } as CSSProperties} className={`min-h-dvh overflow-x-clip wrap-break-word ${className} ${letters.className}`}>
      <EnvelopeGate guestName={data.guest.name} forLabel={labels.for} openLabel={labels.open} seal={seal} card={card} backdrop={backdrop}>
        <main>{children}{extra}<Closing data={data} /></main>
        {data.music && <MusicButton key={data.music.src} src={data.music.src} playLabel={labels.playMusic} muteLabel={labels.muteMusic} />}
      </EnvelopeGate>
    </div>
  );
}
