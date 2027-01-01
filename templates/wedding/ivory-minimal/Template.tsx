import { Details } from "@/components/invitation/details";
import { bodoni } from "@/components/invitation/fonts";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { formatDate, formatTime } from "@/lib/invitation";
import type { TemplateProps } from "@/lib/templates";

/** The first letter as people read it. In Sinhala and Tamil one letter can be several characters. */
const initial = (name: string) => [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name.trim())][0]?.segment ?? "";

function Initials({ names, className }: { names: string[]; className: string }) {
  return (
    <span aria-hidden="true" className={`flex items-center justify-center font-display leading-none ${className}`}>
      {names.slice(0, 2).map((name, i) => (
        <span key={i} className={i > 0 ? "mt-[0.42em] -ml-[0.16em] text-[color:var(--cb08d4f,#b08d4f)]" : "-mt-[0.1em]"}>{initial(name)}</span>
      ))}
    </span>
  );
}

export default function IvoryMinimal({ data, showReply = true, extra }: TemplateProps) {
  const part = (options: Intl.DateTimeFormatOptions) => formatDate(data.startsAt, data.language, options);
  return (
    <InvitationShell
      data={data}
      extra={extra}
      className={`${bodoni.variable} bg-[color:var(--cfbf8f1,#fbf8f1)] text-[color:var(--c1f1d19,#1f1d19)] [--face-display:var(--font-bodoni)]`}
      colours={{
        "--inv-gate": "linear-gradient(var(--cf5f0e4,#f5f0e4), var(--ce9e1cf,#e9e1cf))",
        "--inv-gate-ink": "var(--c1f1d19,#1f1d19)",
        "--inv-button": "var(--c1f1d19,#1f1d19)",
        "--inv-button-ink": "var(--cfbf8f1,#fbf8f1)",
        "--inv-radius": "0px",
        "--env-paper": "var(--cfffdf8,#fffdf8)",
        "--env-flap": "var(--cf7f2e6,#f7f2e6)",
        "--env-liner": "var(--ccdb98d,#cdb98d)",
        "--env-ink": "var(--c1f1d19,#1f1d19)",
        "--env-card": "var(--cf3eddf,#f3eddf)",
        "--env-card-ink": "var(--c1f1d19,#1f1d19)",
      }}
      seal={<span className="grid size-full place-items-center rounded-full bg-[color:var(--c1f1d19,#1f1d19)] text-[color:var(--cfbf8f1,#fbf8f1)]"><Initials names={data.names} className="text-3xl" /></span>}
      card={<span className="block px-5 pt-6 text-center font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="mx-auto flex min-h-[max(40rem,100svh)] max-w-5xl flex-col justify-between px-6 pt-10 pb-8 text-center">
        <p>{data.invitationLine}</p>
        <Initials names={data.names} className={`py-4 ${data.language === "en" ? "text-[min(52vw,46svh)]" : "text-[min(34vw,36svh)]"}`} />
        <div>
          <h1 className="font-display text-[clamp(2.1rem,10vw,4.5rem)] leading-tight">
            {data.names.map((name, i) => <span key={i} className="inline-block">{i > 0 && <span className="mx-[0.25em] text-[color:var(--c86682f,#86682f)] italic">&amp;</span>}{name}</span>)}
          </h1>
          <div className="mx-auto mt-7 grid max-w-xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 max-sm:in-[:lang(si),:lang(ta)]:text-sm border-y border-[color:var(--c1f1d19,#1f1d19)] py-4">
            <p className="leading-snug">{part({ weekday: "long" })}<br />{formatTime(data.startsAt.slice(11, 16), data.language)}</p>
            <p className="border-x border-[color:var(--c1f1d19,#1f1d19)]/40 px-4 font-display text-6xl leading-none">{part({ day: "numeric" })}</p>
            <p className="leading-snug">{part({ month: "long" })}<br />{part({ year: "numeric" })}</p>
          </div>
          <p className="mt-4">{data.venue.name}</p>
        </div>
      </header>
      <Details
        data={data}
        showReply={showReply}
        look={{
          section: "text-center",
          heading: "font-display text-4xl",
          message: "font-display text-2xl leading-snug italic",
          countdown: "border-y border-[color:var(--c1f1d19,#1f1d19)] py-5",
          cell: "border-l border-[color:var(--c1f1d19,#1f1d19)]/40 first:border-0",
          programme: "table",
          rule: "border-[color:var(--c1f1d19,#1f1d19)]/30",
          accent: "text-[color:var(--c765a26,#765a26)]",
        }}
      />
    </InvitationShell>
  );
}
