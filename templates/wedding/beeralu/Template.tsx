import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { pinyon } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { Lace, LaceEdge, LaceSeal } from "./art";

export default function Beeralu({ data, showReply = true, extra }: TemplateProps) {
  // The names stand inside the lace, so longer names are smaller. In hundredths of its width.
  const size = Math.min(13, 92 / Math.max(...data.names.map((name) => name.length)));
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${pinyon.variable} bg-[color:var(--cf3f7fb,#f3f7fb)] text-[color:var(--c1f3a57,#1f3a57)]`}
      colours={{
        "--inv-gate": "linear-gradient(var(--c8eabc7,#8eabc7), var(--c5f84a9,#5f84a9))",
        "--inv-gate-ink": "var(--cffffff,#ffffff)",
        "--inv-button": "var(--c2d5279,#2d5279)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "0.75rem",
        "--env-paper": "var(--cffffff,#ffffff)",
        "--env-flap": "var(--ceff5fa,#eff5fa)",
        "--env-liner": "var(--c7f9dbb,#7f9dbb)",
        "--env-ink": "var(--c1f3a57,#1f3a57)",
        "--env-card": "var(--cdce7f1,#dce7f1)",
        "--env-card-ink": "var(--c1f3a57,#1f3a57)",
      }}
      seal={<LaceSeal />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="flex min-h-[max(40rem,100svh)] flex-col items-center justify-center gap-7 overflow-hidden bg-[radial-gradient(circle_at_50%_42%,var(--ca3bcd3,#a3bcd3),var(--c6f92b4,#6f92b4))] px-5 py-8 text-center text-white">
        <p className="text-lg text-[color:var(--c14293f,#14293f)]">{data.invitationLine}</p>
        <div className="@container relative w-[min(112vw,70svh)] max-w-[40rem] min-w-[23rem] shrink-0">
          <Lace className="w-full drop-shadow-[0_0.5rem_0.75rem_rgb(31_58_87/0.25)]" />
          <h1 className="absolute inset-[27%] flex flex-col items-center justify-center leading-none text-[color:var(--c1f3a57,#1f3a57)] [--face-display:var(--font-pinyon)]" style={{ fontSize: `${size}cqw` }}>
            {data.names.map((name, i) => <span key={i} className="font-display">{i > 0 && <span className="block text-[0.6em] leading-[0.9] text-[color:var(--c3d6a94,#3d6a94)]">&amp;</span>}{name}</span>)}
          </h1>
        </div>
        <div className="text-[color:var(--c14293f,#14293f)]">
          <p className="font-display text-2xl">{longDate(data)}</p>
          <p className="mt-1 text-lg">{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "font-display text-[2.75rem] leading-none",
          countdown: "gap-2",
          cell: "aspect-square justify-center rounded-full bg-[color:var(--cdce7f1,#dce7f1)]",
          programme: "chain",
          card: "rounded-[2rem] bg-[color:var(--c2d5279,#2d5279)] text-white [&_.text-sm]:text-[color:var(--cdce7f1,#dce7f1)]",
          rule: "border-[color:var(--c7f9dbb,#7f9dbb)]",
          accent: "text-[color:var(--c2f5a84,#2f5a84)]",
          divider: <div className="bg-[color:var(--c7f9dbb,#7f9dbb)] pb-3"><LaceEdge /></div>,
        }}
      />
    </InvitationShell>
  );
}
