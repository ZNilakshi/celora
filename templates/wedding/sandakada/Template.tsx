import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { Moonstone, StoneFlower } from "./art";

export default function Sandakada({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cf8f0df,#f8f0df)] text-[color:var(--c3b2c1a,#3b2c1a)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--ce6d5b3,#e6d5b3), var(--cf3e8d0,#f3e8d0))",
        "--inv-gate-ink": "var(--c3b2c1a,#3b2c1a)",
        "--inv-button": "var(--c5d4220,#5d4220)",
        "--inv-button-ink": "var(--cfbf3e0,#fbf3e0)",
        "--inv-radius": "0.25rem",
        "--env-paper": "var(--cfbf5e6,#fbf5e6)",
        "--env-flap": "var(--cf1e5c9,#f1e5c9)",
        "--env-liner": "var(--cb98a41,#b98a41)",
        "--env-ink": "var(--c3b2c1a,#3b2c1a)",
        "--env-card": "var(--cefe0c0,#efe0c0)",
        "--env-card-ink": "var(--c3b2c1a,#3b2c1a)",
      }}
      seal={<StoneFlower seal className="size-full" />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="overflow-hidden bg-linear-to-b from-[color:var(--ce9dabb,#e9dabb)] to-[color:var(--cf8f0df,#f8f0df)] pb-6 text-center">
        <Moonstone className="relative left-1/2 w-[max(118vw,26rem)] -translate-x-1/2 drop-shadow-[0_1rem_1.25rem_rgb(93_66_32/0.35)] md:w-[min(58rem,112svh)]" />
        <div className="px-5 pt-9">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 text-[clamp(2.75rem,14.5vw,5.5rem)] leading-[1.05]">
            {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && <span className="text-[color:var(--c8a5f24,#8a5f24)]">&amp; </span>}{name} </span>)}
          </h1>
          <p className="mx-auto mt-6 max-w-sm border-y-4 border-double border-[color:var(--cb98a41,#b98a41)] py-3 font-display text-xl">{longDate(data)}</p>
          <p className="mt-3">{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "text-4xl",
          countdown: "bg-[color:var(--c5d4220,#5d4220)] py-5 text-[color:var(--cfbf3e0,#fbf3e0)]",
          cell: "border-l border-[color:var(--cecc873,#ecc873)]/40 first:border-0",
          programme: "chain",
          card: "border-y-4 border-double border-[color:var(--cb98a41,#b98a41)] bg-[color:var(--cefe0c0,#efe0c0)]",
          rule: "border-[color:var(--cb98a41,#b98a41)]",
          accent: "text-[color:var(--c7c5420,#7c5420)]",
          divider: <div className="flex items-center justify-center gap-4"><span className="h-px w-24 bg-[color:var(--cb98a41,#b98a41)]" /><StoneFlower className="size-16" /><span className="h-px w-24 bg-[color:var(--cb98a41,#b98a41)]" /></div>,
        }}
      />
    </InvitationShell>
  );
}
