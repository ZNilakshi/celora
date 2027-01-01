import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { Curtain, KnotMark, Weave } from "./art";

export default function Gokkola({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[#1d4a36] text-[#fbf7dc]"
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 30%, #35705a, #16392a)",
        "--inv-gate-ink": "#fbf7dc",
        "--inv-button": "#1d4a36",
        "--inv-button-ink": "#fbf7dc",
        "--inv-radius": "0.5rem",
        "--env-paper": "#fbf7dc",
        "--env-flap": "#f2edc0",
        "--env-liner": "#a3b044",
        "--env-ink": "#1d4a36",
        "--env-card": "#16392a",
        "--env-card-ink": "#f2eda8",
      }}
      seal={<KnotMark ground />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="relative flex min-h-[max(40rem,100svh)] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_60%,#2f6a52,#1a4231_75%)] text-center">
        <Curtain className="absolute inset-x-0 top-0 h-[min(44svh,21rem)] w-full md:h-[52svh]" />
        <div className="relative mt-[min(38svh,19rem)] px-6 pb-10 md:mt-[34svh]">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 text-[clamp(2.9rem,15vw,5.5rem)] leading-[1.04] text-[#f2eda8]">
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
          ground: "bg-[#fbf9e8] text-[#1d3a2b]",
          heading: "text-4xl",
          countdown: "border-y-2 border-[#a3b044] py-5",
          cell: "border-l border-[#a3b044]/60 first:border-0",
          programme: "line",
          mark: <KnotMark className="size-10 max-w-none" />,
          rule: "border-[#a3b044]",
          accent: "text-[#566820]",
          divider: <Weave />,
        }}
      />
    </InvitationShell>
  );
}
