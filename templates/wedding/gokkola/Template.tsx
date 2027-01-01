import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { Curtain, KnotMark, Weave } from "./art";

export default function Gokkola({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--c1d4a36,#1d4a36)] text-[color:var(--cfbf7dc,#fbf7dc)]"
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 30%, var(--c35705a,#35705a), var(--c16392a,#16392a))",
        "--inv-gate-ink": "var(--cfbf7dc,#fbf7dc)",
        "--inv-button": "var(--c1d4a36,#1d4a36)",
        "--inv-button-ink": "var(--cfbf7dc,#fbf7dc)",
        "--inv-radius": "0.5rem",
        "--env-paper": "var(--cfbf7dc,#fbf7dc)",
        "--env-flap": "var(--cf2edc0,#f2edc0)",
        "--env-liner": "var(--ca3b044,#a3b044)",
        "--env-ink": "var(--c1d4a36,#1d4a36)",
        "--env-card": "var(--c16392a,#16392a)",
        "--env-card-ink": "var(--cf2eda8,#f2eda8)",
      }}
      seal={<KnotMark ground />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="relative flex min-h-[max(40rem,100svh)] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_60%,var(--c2f6a52,#2f6a52),var(--c1a4231,#1a4231)_75%)] text-center">
        <Curtain className="absolute inset-x-0 top-0 h-[min(44svh,21rem)] w-full md:h-[52svh]" />
        <div className="relative mt-[min(38svh,19rem)] px-6 pb-10 md:mt-[34svh]">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 text-[clamp(2.9rem,15vw,5.5rem)] leading-[1.04] text-[color:var(--cf2eda8,#f2eda8)]">
            {data.names.map((name, i) => <span key={i} className="block">{i > 0 && "& "}{name}</span>)}
          </h1>
          <p className="mt-6 font-display text-xl">{longDate(data)}</p>
          <p>{timeAndPlace(data)}</p>
        </div>
      </header>
      <Weave />
      <Details
        data={data}
        showReply={showReply}
        look={{
          ground: "bg-[color:var(--cfbf9e8,#fbf9e8)] text-[color:var(--c1d3a2b,#1d3a2b)]",
          heading: "text-4xl",
          countdown: "border-y-2 border-[color:var(--ca3b044,#a3b044)] py-5",
          cell: "border-l border-[color:var(--ca3b044,#a3b044)]/60 first:border-0",
          programme: "line",
          mark: <KnotMark className="size-10 max-w-none" />,
          rule: "border-[color:var(--ca3b044,#a3b044)]",
          accent: "text-[color:var(--c566820,#566820)]",
          divider: <Weave />,
        }}
      />
    </InvitationShell>
  );
}
