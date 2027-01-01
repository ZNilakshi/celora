import Image from "next/image";
import { Details, longDate, timeAndPlace } from "@/components/invitation/details";
import { newsreader } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import white from "@/components/site/flowers/cream.webp";
import type { TemplateProps } from "@/lib/templates";

export default function SuduTulip({ data, showReply = true, extra }: TemplateProps) {
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${newsreader.variable} bg-[color:var(--cf6f8f7,#f6f8f7)] text-[color:var(--c26302c,#26302c)] [--face-display:var(--font-news)]`}
      colours={{
        "--inv-gate": "linear-gradient(160deg, var(--cf6f8f7,#f6f8f7), var(--ccfd8d8,#cfd8d8))",
        "--inv-gate-ink": "var(--c26302c,#26302c)",
        "--inv-button": "var(--c38463c,#38463c)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "0px",
        "--env-paper": "var(--cffffff,#ffffff)",
        "--env-flap": "var(--cf1f4f3,#f1f4f3)",
        "--env-liner": "var(--caebbb5,#aebbb5)",
        "--env-ink": "var(--c26302c,#26302c)",
        "--env-card": "var(--ce4e9ea,#e4e9ea)",
        "--env-card-ink": "var(--c26302c,#26302c)",
      }}
      seal={
        <span className="relative block size-full overflow-hidden rounded-full bg-[color:var(--c5a6a4a,#5a6a4a)]">
          <Image src={white} alt="" sizes="8rem" className="absolute top-[12%] -left-[14%] h-auto w-[112%] max-w-none" />
        </span>
      }
      card={<span className="block px-5 pt-6 text-left font-display text-2xl leading-tight font-light italic">{data.names.join(" & ")}</span>}
    >
      <header className="relative min-h-[max(40rem,100svh)] overflow-hidden bg-[linear-gradient(155deg,var(--cf6f8f7,#f6f8f7)_10%,var(--cdde4e4,#dde4e4)_55%,var(--cc6d0cf,#c6d0cf))]">
        <Image
          src={white} alt="" preload sizes="(min-width: 768px) 46rem, 130vw"
          className="absolute -top-[6%] -right-[34%] h-[88%] w-auto max-w-none -scale-x-100 drop-shadow-[0_2rem_2.5rem_rgb(50_64_60/0.28)] md:-top-[8%] md:right-[2%] md:h-[135%]"
        />
        <div className="relative flex min-h-[max(40rem,100svh)] max-w-[60rem] flex-col justify-end bg-linear-to-t from-[color:var(--cf6f8f7,#f6f8f7)] via-[color:var(--cf6f8f7,#f6f8f7)]/85 via-40% to-transparent to-58% px-6 pb-9 md:justify-center md:bg-none md:px-[8vw] md:pb-0">
          <p>{data.invitationLine}</p>
          <h1 className="mt-2 font-display text-[clamp(3.25rem,17vw,7.5rem)] leading-[0.95] font-extralight tracking-tight">
            {data.names.map((name, i) => <span key={i} className={`block ${i > 0 ? "pl-[0.5em]" : ""}`}>{i > 0 && <span className="italic">&amp; </span>}{name}</span>)}
          </h1>
          <p className="mt-6 font-display text-xl">{longDate(data)}</p>
          <p>{timeAndPlace(data)}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          heading: "font-display text-4xl font-light tracking-tight",
          message: "font-display text-3xl leading-tight font-light italic",
          countdown: "border-y border-[color:var(--c9fada6,#9fada6)] py-5",
          programme: "table",
          rule: "border-[color:var(--c9fada6,#9fada6)]",
          accent: "text-[color:var(--c4c5c46,#4c5c46)]",
        }}
      />
    </InvitationShell>
  );
}
