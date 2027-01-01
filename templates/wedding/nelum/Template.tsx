import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { Lotus, LotusMark } from "./art";

export default function Nelum({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cfff6f5,#fff6f5)] text-[color:var(--c4a2140,#4a2140)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--cfff1ef,#fff1ef), var(--cf7c9d6,#f7c9d6))",
        "--inv-gate-ink": "var(--c4a2140,#4a2140)",
        "--inv-button": "var(--c5b2750,#5b2750)",
        "--inv-button-ink": "var(--cfff6f5,#fff6f5)",
        "--inv-radius": "1.25rem",
        "--env-paper": "var(--cfffaf8,#fffaf8)",
        "--env-flap": "var(--cfdeaee,#fdeaee)",
        "--env-liner": "var(--cd76d9c,#d76d9c)",
        "--env-ink": "var(--c4a2140,#4a2140)",
        "--env-card": "var(--cfbdfe6,#fbdfe6)",
        "--env-card-ink": "var(--c4a2140,#4a2140)",
      }}
      seal={<LotusMark id="ne-seal" round className="size-full" />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="relative flex min-h-[max(41rem,100svh)] flex-col overflow-hidden bg-linear-to-b from-[color:var(--cfff4f0,#fff4f0)] via-[color:var(--cfbdfe6,#fbdfe6)] to-[color:var(--cf3b9cb,#f3b9cb)] px-5 pt-14 text-center">
        <p>{data.invitationLine}</p>
        <h1 className="mt-3 text-[clamp(2.9rem,15vw,5.75rem)] leading-[1.04]">
          {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && <span className="text-[color:var(--ca8477a,#a8477a)]">&amp; </span>}{name} </span>)}
        </h1>
        <p className="mt-5 font-display text-xl">{longDate(data)}</p>
        <p>{timeAndPlace(data)}</p>
        <Lotus className="absolute inset-x-0 bottom-0 h-[min(50svh,23rem)] w-full md:h-[56svh]" />
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "text-4xl",
          countdown: "gap-2",
          cell: "rounded-[1.25rem] bg-[color:var(--cfbdfe6,#fbdfe6)] py-4",
          programme: "line",
          mark: <LotusMark id="ne-time" className="w-11 max-w-none" />,
          rule: "border-[color:var(--cd9b06a,#d9b06a)]",
          accent: "text-[color:var(--c97386a,#97386a)]",
          divider: <LotusMark id="ne-rest" className="mx-auto w-36" />,
        }}
      />
    </InvitationShell>
  );
}
