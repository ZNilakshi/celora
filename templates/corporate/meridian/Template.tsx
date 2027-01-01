import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { Tiles, TileSeal } from "./art";

export default function Meridian({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cf6f7fa,#f6f7fa)] text-[color:var(--c101828,#101828)]"
      colours={{
        "--inv-gate": "linear-gradient(135deg, var(--c1f3fd6,#1f3fd6) 55%, var(--c1a34b3,#1a34b3) 55%)",
        "--inv-gate-ink": "var(--cffffff,#ffffff)",
        "--inv-button": "var(--c1f3fd6,#1f3fd6)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "0.25rem",
        "--env-paper": "var(--cffffff,#ffffff)",
        "--env-flap": "var(--ce9ecf7,#e9ecf7)",
        "--env-liner": "var(--c101828,#101828)",
        "--env-ink": "var(--c101828,#101828)",
        "--env-card": "var(--cdfe4f5,#dfe4f5)",
        "--env-card-ink": "var(--c101828,#101828)",
      }}
      seal={<TileSeal />}
      card={<span className="block px-5 pt-5 text-left font-sans text-xl leading-tight font-bold">{data.names.join(" & ")}</span>}
    >
      <header>
        {data.detail && <p className="mx-auto max-w-2xl px-6 py-5 text-lg font-bold">{data.detail}</p>}
        <Tiles className="block h-48 w-full md:h-72" />
        <div className="mx-auto max-w-2xl px-6 pt-9 pb-10">
          <p className="text-lg">{data.invitationLine}</p>
          <h1 className="mt-2 font-sans text-[clamp(2.6rem,13vw,5rem)] leading-[1] font-bold tracking-tight">{data.names.join(" & ")}</h1>
          <p className="mt-5 max-w-[42ch] text-lg">{data.message}</p>
        </div>
      </header>
      <CoverPhoto data={data} className="max-w-2xl" />

      <div className="mx-auto max-w-2xl px-6">
        <section className="grid grid-cols-[auto_1fr] items-center gap-x-6 border-y-4 border-[color:var(--c101828,#101828)] py-6">
          <p className="text-7xl leading-none font-bold text-[color:var(--c1f3fd6,#1f3fd6)] tabular-nums">{formatDate(data.startsAt, data.language, { day: "numeric" })}</p>
          <div className="text-lg leading-snug">
            <p className="text-xl font-bold">{formatDate(data.startsAt, data.language, { month: "long", year: "numeric" })}</p>
            <p>{formatDate(data.startsAt, data.language, { weekday: "long" })}, {formatTime(data.startsAt.slice(11, 16), data.language)}</p>
            <p>{data.venue.name}</p>
          </div>
        </section>
        <Countdown startsAt={data.startsAt} labels={labels} className="py-6" cellClassName="border-l border-[color:var(--c101828,#101828)]/25 first:border-0 [&_dd]:font-sans [&_dd]:font-bold" />

        {data.programme.length > 0 && (
          <section className="pt-10">
            <h2 className="font-sans text-3xl font-bold">{labels.programme}</h2>
            <ol className="mt-4 border-t border-[color:var(--c101828,#101828)]/25">
              {data.programme.map((item) => (
                <li key={item.time + item.title} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-[color:var(--c101828,#101828)]/25 py-4">
                  <span className="font-bold text-[color:var(--c1f3fd6,#1f3fd6)] tabular-nums">{formatTime(item.time, data.language)}</span>
                  <span className="text-lg leading-snug">{item.title}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="py-14">
          <h2 className="font-sans text-3xl font-bold">{labels.venue}</h2>
          <p className="mt-3 text-xl font-bold">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-7"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
          <DressColours data={data} />
        </section>
      </div>

      <StoryAndPhotos data={data} heading="font-sans text-3xl font-bold" className="mx-auto max-w-2xl px-6" />
      {showReply && (
        <section className="bg-white">
          <div className="mx-auto max-w-2xl px-6 pt-12 pb-28">
            <h2 className="font-sans text-3xl font-bold">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </div>
        </section>
      )}
    </InvitationShell>
  );
}
