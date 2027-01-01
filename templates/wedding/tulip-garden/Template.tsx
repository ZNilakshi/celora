import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { newsreader } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import type { TemplateProps } from "@/lib/templates";
import { TulipRow, TulipSeal } from "./art";

export default function TulipGarden({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${newsreader.variable} bg-[#fffdf6] text-[#2c3716] [--face-display:var(--font-news)]`}
      colours={{
        "--inv-gate": "linear-gradient(#fdf5d2, #f9e391 55%, #f3cd4e)",
        "--inv-gate-ink": "#2c3716",
        "--inv-button": "#3d4b1c",
        "--inv-button-ink": "#fffdf6",
        "--inv-radius": "999px",
        "--env-paper": "#fffdf6",
        "--env-flap": "#fdf5d2",
        "--env-liner": "#f3cd4e",
        "--env-ink": "#2c3716",
        "--env-card": "#f9e391",
        "--env-card-ink": "#2c3716",
      }}
      seal={<TulipSeal ground="#3d4b1c" />}
      card={<span className="block px-5 pt-5 text-center font-display text-2xl leading-tight font-light">{data.names.join(" & ")}</span>}
    >
      <header className="relative flex min-h-[max(40rem,100svh)] flex-col overflow-hidden bg-linear-to-b from-[#fdf5d2] via-[#f9e391] to-[#f3cd4e] px-5 pt-12 text-center md:pt-16">
        <p>{data.invitationLine}</p>
        <h1 className="mt-4 font-display text-[clamp(3.25rem,19vw,7.5rem)] leading-[0.92] font-light tracking-tight">
          {data.names.map((name, i) => <span key={i} className="block">{i > 0 && <span className="italic">&amp; </span>}{name}</span>)}
        </h1>
        <p className="mt-6 font-display text-xl">{longDate(data)}</p>
        <p>{timeAndPlace(data)}</p>
        <TulipRow />
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          heading: "font-display text-5xl font-light tracking-tight",
          message: "font-display text-3xl leading-tight font-light",
          countdown: "rounded-[1.75rem] bg-[#f9e391] py-5",
          programme: "cards",
          card: "rounded-[1.5rem] bg-[#fdf5d2]",
          rule: "border-[#d9c47a]",
          accent: "text-[#4a5a24]",
        }}
      />
    </InvitationShell>
  );
}
