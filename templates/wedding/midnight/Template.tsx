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
      className={`${italiana.variable} bg-[color:var(--c0a1226,#0a1226)] text-[color:var(--cf4efe0,#f4efe0)]`}
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 30%, var(--c2a3a6b,#2a3a6b), var(--c0a1226,#0a1226) 75%)",
        "--inv-gate-ink": "var(--cf4efe0,#f4efe0)",
        "--inv-button": "var(--ce3c67f,#e3c67f)",
        "--inv-button-ink": "var(--c0a1226,#0a1226)",
        "--inv-radius": "0.5rem",
        "--env-paper": "var(--c1a2747,#1a2747)",
        "--env-flap": "var(--c22315a,#22315a)",
        "--env-liner": "var(--cc79f4b,#c79f4b)",
        "--env-ink": "var(--cf4efe0,#f4efe0)",
        "--env-card": "var(--c101b38,#101b38)",
        "--env-card-ink": "var(--cf2dfae,#f2dfae)",
      }}
      seal={<RingsSeal />}
      card={<span className="block px-5 pt-6 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="relative min-h-[max(40rem,100svh)] overflow-hidden bg-linear-to-b from-[color:var(--c16234a,#16234a)] to-[color:var(--c0a1226,#0a1226)] text-center">
        <Sky className="absolute inset-x-0 top-0 mx-auto h-[max(40rem,100svh)] w-full max-w-[calc(max(40rem,100svh)*0.5)]" />
        <div className="relative flex min-h-[max(40rem,100svh)] flex-col justify-end px-5 pb-12">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 font-display [--face-display:var(--font-italiana)] text-[clamp(3rem,15.5vw,6rem)] leading-[1.02] text-[color:var(--cf2dfae,#f2dfae)]">
            {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && "& "}{name} </span>)}
          </h1>
          <p className="mt-6 text-lg">{longDate(data)}</p>
          <p className="text-[color:var(--cc5cbe0,#c5cbe0)]">{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "font-display text-4xl text-[color:var(--cf2dfae,#f2dfae)]",
          message: "font-display text-2xl leading-snug",
          countdown: "gap-2",
          cell: "rounded-lg border border-[color:var(--ce3c67f,#e3c67f)]/50 py-4",
          programme: "chain",
          card: "rounded-lg border border-[color:var(--ce3c67f,#e3c67f)] bg-[color:var(--c14203f,#14203f)]",
          rule: "border-[color:var(--ce3c67f,#e3c67f)]/70",
          accent: "text-[color:var(--ce3c67f,#e3c67f)]",
        }}
      />
    </InvitationShell>
  );
}
