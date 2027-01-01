import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { Elephant, HeartMark, HeartSeal, Washing } from "./art";

export default function PunchiAli({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cfff1cf,#fff1cf)] text-center text-[color:var(--c2f3e4e,#2f3e4e)]"
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 45%, var(--cfff8e6,#fff8e6), var(--cffe2a3,#ffe2a3))",
        "--inv-gate-ink": "var(--c2f3e4e,#2f3e4e)",
        "--inv-button": "var(--ca83c26,#a83c26)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "1.5rem",
        "--env-paper": "var(--cdbe6ec,#dbe6ec)",
        "--env-flap": "var(--cc9d8e1,#c9d8e1)",
        "--env-liner": "var(--ce2684c,#e2684c)",
        "--env-ink": "var(--c2f3e4e,#2f3e4e)",
        "--env-card": "var(--cfff8e6,#fff8e6)",
        "--env-card-ink": "var(--c2f3e4e,#2f3e4e)",
      }}
      seal={<HeartSeal />}
      card={<span className="flex h-full flex-col items-center gap-1 pt-4 font-display text-xl leading-tight"><HeartMark className="w-9" />{data.names.join(" & ")}</span>}
    >
      <header className="mx-auto max-w-lg px-6 pt-10 pb-8">
        <p className="text-lg">{data.invitationLine}</p>
        <h1 className="mt-2 text-[clamp(2.6rem,14vw,4.5rem)] leading-[1.05]">
          {data.names.map((name, i) => <span key={i} className="block">{i > 0 && <span className="text-[color:var(--ca83c26,#a83c26)]">&amp; </span>}{name}</span>)}
        </h1>
        <Elephant className="mx-auto mt-4 w-full max-w-sm" />
        <p className="mx-auto mt-5 max-w-[28ch] font-display text-2xl leading-snug">{data.message}</p>
      </header>

      <CoverPhoto data={data} />
      <Washing className="mx-auto block w-full max-w-2xl" />
      <div className="-mt-8 rounded-t-[3rem] bg-white pt-20">
        <div className="mx-auto max-w-lg px-6">
          <section>
            <p className="font-display text-3xl leading-tight">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long" })}</p>
            <p className="mt-1 text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
            <Countdown startsAt={data.startsAt} labels={labels} className="mt-7 rounded-3xl bg-[color:var(--ce4edf2,#e4edf2)] py-4" />
          </section>

          {data.programme.length > 0 && (
            <section className="py-14">
              <h2 className="text-3xl">{labels.programme}</h2>
              <ol className="mt-6 grid gap-6">
                {data.programme.map((item) => (
                  <li key={item.time + item.title} className="grid justify-items-center gap-1">
                    <HeartMark className="w-6" />
                    <p className="font-display text-2xl leading-tight">{item.title}</p>
                    <p>{formatTime(item.time, data.language)}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="pb-14">
            <h2 className="text-3xl">{labels.venue}</h2>
            <p className="mt-3 text-xl font-semibold">{data.venue.name}</p>
            <p className="mb-5">{data.venue.address}</p>
            <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
            <AddToCalendar data={data} />
            {data.dressCode && <p className="mt-7"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
            <DressColours data={data} />
          </section>
        </div>

        <StoryAndPhotos data={data} heading="text-3xl" className="mx-auto max-w-lg px-6" />
        {showReply && (
          <section className="bg-[color:var(--ce4edf2,#e4edf2)] px-6 pt-12 pb-28">
            <div className="mx-auto max-w-lg">
              <h2 className="text-3xl">{labels.reply}</h2>
              <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
              <ReplyForm guest={data.guest} labels={labels} />
            </div>
          </section>
        )}
      </div>
    </InvitationShell>
  );
}
