import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { italiana } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { RingsSeal, Sky } from "./art";

export default function Midnight({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${italiana.variable} bg-[#0a1226] text-[#f4efe0]`}
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 30%, #2a3a6b, #0a1226 75%)",
        "--inv-gate-ink": "#f4efe0",
        "--inv-button": "#e3c67f",
        "--inv-button-ink": "#0a1226",
        "--inv-radius": "0.5rem",
        "--env-paper": "#1a2747",
        "--env-flap": "#22315a",
        "--env-liner": "#c79f4b",
        "--env-ink": "#f4efe0",
        "--env-card": "#101b38",
        "--env-card-ink": "#f2dfae",
      }}
      seal={<RingsSeal />}
      card={<span className="block px-5 pt-6 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="relative min-h-[max(40rem,100svh)] overflow-hidden bg-linear-to-b from-[#16234a] to-[#0a1226] text-center">
        <Sky className="absolute inset-x-0 top-0 mx-auto h-[max(40rem,100svh)] w-full max-w-[calc(max(40rem,100svh)*0.5)]" />
        <div className="relative flex min-h-[max(40rem,100svh)] flex-col justify-end px-5 pb-12">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 font-display [--face-display:var(--font-italiana)] text-[clamp(3rem,15.5vw,6rem)] leading-[1.02] text-[#f2dfae]">
            {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && "& "}{name} </span>)}
          </h1>
          <p className="mt-6 text-lg">{longDate(data)}</p>
          <p className="text-[#c5cbe0]">{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "font-display text-4xl text-[#f2dfae]",
          message: "font-display text-2xl leading-snug",
          countdown: "gap-2",
          cell: "rounded-lg border border-[#e3c67f]/50 py-4",
          programme: "chain",
          card: "rounded-lg border border-[#e3c67f] bg-[#14203f]",
          rule: "border-[#e3c67f]/70",
          accent: "text-[#e3c67f]",
        }}
      />
    </InvitationShell>
  );
}
