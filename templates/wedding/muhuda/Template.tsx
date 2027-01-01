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
      className={`${josefin.variable} bg-[color:var(--cf4e7cd,#f4e7cd)] text-[color:var(--c123f47,#123f47)] [--face-display:var(--font-josefin)]`}
      colours={{
        "--inv-gate": "linear-gradient(var(--c0f6873,#0f6873), var(--c2b9ca3,#2b9ca3) 58%, var(--c79cfca,#79cfca) 84%, var(--cffffff,#ffffff) 84.2%, var(--cffffff,#ffffff) 84.9%, var(--cf4e7cd,#f4e7cd) 85.1%)",
        "--inv-gate-ink": "var(--cffffff,#ffffff)",
        "--inv-button": "var(--c0f6873,#0f6873)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "999px",
        "--env-paper": "var(--cfffaf0,#fffaf0)",
        "--env-flap": "var(--cf8ecd3,#f8ecd3)",
        "--env-liner": "var(--c2b9ca3,#2b9ca3)",
        "--env-ink": "var(--c123f47,#123f47)",
        "--env-card": "var(--cdff1ec,#dff1ec)",
        "--env-card-ink": "var(--c123f47,#123f47)",
      }}
      seal={<ShellSeal />}
      card={<span className="block px-5 pt-6 text-left font-display text-2xl leading-tight font-light">{data.names.join(" & ")}</span>}
    >
      <header className="flex min-h-[max(40rem,100svh)] flex-col overflow-hidden">
        <Beach className="h-[56svh] min-h-80 w-full shrink-0" />
        <div className="relative mx-auto -mt-3 w-full max-w-5xl px-6 pb-10 md:text-center">
          <p>{data.invitationLine}</p>
          <h1 className="mt-3 font-display text-[clamp(2.9rem,15vw,5.5rem)] leading-[0.98] font-light tracking-tight">
            {data.names.map((name, i) => <span key={i} className="block md:inline">{i > 0 && <span className="text-[color:var(--c1d7f86,#1d7f86)]">&amp; </span>}{name} </span>)}
          </h1>
          <p className="mt-5 text-lg font-semibold">{longDate(data)}</p>
          <p>{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          ground: "bg-[color:var(--cfffaf0,#fffaf0)]",
          heading: "font-display text-4xl font-light",
          message: "font-display text-2xl leading-snug font-light",
          countdown: "rounded-[2rem] bg-[color:var(--c0f6873,#0f6873)] py-5 text-white",
          programme: "cards",
          card: "rounded-[1.5rem] bg-[color:var(--cdff1ec,#dff1ec)]",
          rule: "border-[color:var(--c79cfca,#79cfca)]",
          accent: "text-[color:var(--c136a72,#136a72)]",
          divider: <WaveLine />,
        }}
      />
    </InvitationShell>
  );
}
