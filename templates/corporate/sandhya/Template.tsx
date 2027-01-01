import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { City, CitySeal } from "./art";

export default function Sandhya({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--c0d2530,#0d2530)] text-[color:var(--cf7ead8,#f7ead8)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--c14404f,#14404f), var(--c96504c,#96504c) 74%, var(--ce09a6b,#e09a6b))",
        "--inv-gate-ink": "var(--cffffff,#ffffff)",
        "--inv-button": "var(--cf2b27a,#f2b27a)",
        "--inv-button-ink": "var(--c0d2530,#0d2530)",
        "--inv-radius": "0.5rem",
        "--env-paper": "var(--cf7ead8,#f7ead8)",
        "--env-flap": "var(--cefdcc2,#efdcc2)",
        "--env-liner": "var(--cb7655a,#b7655a)",
        "--env-ink": "var(--c0d2530,#0d2530)",
        "--env-card": "var(--c0d2530,#0d2530)",
        "--env-card-ink": "var(--cf2b27a,#f2b27a)",
      }}
      seal={<CitySeal />}
      card={<span className="block px-5 pt-6 font-display text-xl leading-tight">{data.names.join(" & ")}</span>}
      backdrop={<City className="absolute inset-x-0 bottom-0 h-52 w-full opacity-60" />}
    >
      <header className="flex min-h-[34rem] flex-col bg-linear-to-b from-[color:var(--c14404f,#14404f)] from-35% via-[color:var(--ca5594f,#a5594f)] via-75% to-[color:var(--cf2b27a,#f2b27a)]">
        <div className="mx-auto w-full max-w-2xl flex-1 px-6 pt-12 pb-10">
          {data.detail && <p className="mb-8 border-b border-[color:var(--cf7ead8,#f7ead8)]/50 pb-3 text-lg font-semibold">{data.detail}</p>}
          <p className="text-lg">{data.invitationLine}</p>
          <h1 className="mt-2 text-[clamp(2.75rem,14vw,5rem)] leading-[1.05]">{data.names.join(" & ")}</h1>
        </div>
        <City className="block h-56 w-full md:h-80" />
      </header>
      <CoverPhoto data={data} className="max-w-2xl" />

      <div className="mx-auto max-w-2xl px-6">
        <section className="py-10">
          <p className="font-display text-3xl leading-tight text-[color:var(--cf2b27a,#f2b27a)]">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          <p className="mt-2 text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
          <p className="mt-6 max-w-[44ch] text-lg">{data.message}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="mt-9 gap-2" cellClassName="rounded-lg bg-[color:var(--c173a48,#173a48)] py-3" />
        </section>

        {data.programme.length > 0 && (
          <section className="py-8">
            <h2 className="text-3xl">{labels.programme}</h2>
            <ol className="mt-5 border-l-2 border-[color:var(--cf2b27a,#f2b27a)]">
              {data.programme.map((item) => (
                <li key={item.time + item.title} className="relative pb-6 pl-6 last:pb-0">
                  <span aria-hidden="true" className="absolute top-2 -left-[0.45rem] size-3 bg-[color:var(--cf2b27a,#f2b27a)]" />
                  <p className="text-[color:var(--cf2b27a,#f2b27a)]">{formatTime(item.time, data.language)}</p>
                  <p className="font-display text-2xl leading-tight">{item.title}</p>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <div className="mt-8 bg-[color:var(--cf7ead8,#f7ead8)] text-[color:var(--c0d2530,#0d2530)]">
        <div className="mx-auto max-w-2xl px-6 pt-12 pb-28 [--inv-button-ink:var(--cffffff,#ffffff)] [--inv-button:var(--c0d2530,#0d2530)]">
          <h2 className="text-3xl">{labels.venue}</h2>
          <p className="mt-3 text-xl font-semibold">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-7"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
          <DressColours data={data} />
          <StoryAndPhotos data={data} heading="text-3xl" className="mt-12 pb-0!" />
          {showReply && (
            <section className="mt-12 border-t border-[color:var(--c0d2530,#0d2530)]/30 pt-10">
              <h2 className="text-3xl">{labels.reply}</h2>
              <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
              <ReplyForm guest={data.guest} labels={labels} />
            </section>
          )}
        </div>
      </div>
    </InvitationShell>
  );
}
