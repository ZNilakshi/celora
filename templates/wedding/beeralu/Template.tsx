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
      className={`${pinyon.variable} bg-[#f3f7fb] text-[#1f3a57]`}
      colours={{
        "--inv-gate": "linear-gradient(#8eabc7, #5f84a9)",
        "--inv-gate-ink": "#ffffff",
        "--inv-button": "#2d5279",
        "--inv-button-ink": "#ffffff",
        "--inv-radius": "0.75rem",
        "--env-paper": "#ffffff",
        "--env-flap": "#eff5fa",
        "--env-liner": "#7f9dbb",
        "--env-ink": "#1f3a57",
        "--env-card": "#dce7f1",
        "--env-card-ink": "#1f3a57",
      }}
      seal={<LaceSeal />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="flex min-h-[max(40rem,100svh)] flex-col items-center justify-center gap-7 overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#a3bcd3,#6f92b4)] px-5 py-8 text-center text-white">
        <p className="text-lg text-[#14293f]">{data.invitationLine}</p>
        <div className="@container relative w-[min(112vw,70svh)] max-w-[40rem] min-w-[23rem] shrink-0">
          <Lace className="w-full drop-shadow-[0_0.5rem_0.75rem_rgb(31_58_87/0.25)]" />
          <h1 className="absolute inset-[27%] flex flex-col items-center justify-center leading-none text-[#1f3a57] [--face-display:var(--font-pinyon)]" style={{ fontSize: `${size}cqw` }}>
            {data.names.map((name, i) => <span key={i} className="font-display">{i > 0 && <span className="block text-[0.6em] leading-[0.9] text-[#3d6a94]">&amp;</span>}{name}</span>)}
          </h1>
        </div>
        <div className="text-[#14293f]">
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
          cell: "aspect-square justify-center rounded-full bg-[#dce7f1]",
          programme: "chain",
          card: "rounded-[2rem] bg-[#2d5279] text-white [&_.text-sm]:text-[#dce7f1]",
          rule: "border-[#7f9dbb]",
          accent: "text-[#2f5a84]",
          divider: <div className="bg-[#7f9dbb] pb-3"><LaceEdge /></div>,
        }}
      />
    </InvitationShell>
  );
}
