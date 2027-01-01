import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { josefin } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { Beach, ShellSeal, WaveLine } from "./art";

export default function Muhuda({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${josefin.variable} bg-[#f4e7cd] text-[#123f47] [--face-display:var(--font-josefin)]`}
      colours={{
        "--inv-gate": "linear-gradient(#0f6873, #2b9ca3 58%, #79cfca 84%, #ffffff 84.2%, #ffffff 84.9%, #f4e7cd 85.1%)",
        "--inv-gate-ink": "#ffffff",
        "--inv-button": "#0f6873",
        "--inv-button-ink": "#ffffff",
        "--inv-radius": "999px",
        "--env-paper": "#fffaf0",
        "--env-flap": "#f8ecd3",
        "--env-liner": "#2b9ca3",
        "--env-ink": "#123f47",
        "--env-card": "#dff1ec",
        "--env-card-ink": "#123f47",
      }}
      seal={<ShellSeal />}
      card={<span className="block px-5 pt-6 text-left font-display text-2xl leading-tight font-light">{data.names.join(" & ")}</span>}
    >
      <header className="flex min-h-[max(40rem,100svh)] flex-col overflow-hidden">
        <Beach className="h-[56svh] min-h-80 w-full shrink-0" />
        <div className="relative mx-auto -mt-3 w-full max-w-5xl px-6 pb-10 md:text-center">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 font-display text-[clamp(2.9rem,15vw,5.5rem)] leading-[0.98] font-light tracking-tight">
            {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && <span className="text-[#1d7f86]">&amp; </span>}{name} </span>)}
          </h1>
          <p className="mt-5 text-lg font-semibold">{longDate(data)}</p>
          <p>{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          ground: "bg-[#fffaf0]",
          heading: "font-display text-4xl font-light",
          message: "font-display text-2xl leading-snug font-light",
          countdown: "rounded-[2rem] bg-[#0f6873] py-5 text-white",
          programme: "cards",
          card: "rounded-[1.5rem] bg-[#dff1ec]",
          rule: "border-[#79cfca]",
          accent: "text-[#136a72]",
          divider: <WaveLine />,
        }}
      />
    </InvitationShell>
  );
}
