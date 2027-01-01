import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { FeatherMark, FeatherRow, FeatherSeal, Peacock } from "./art";

export default function Monara({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cfff7e3,#fff7e3)] text-[color:var(--c1b2358,#1b2358)]"
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 35%, var(--cffdb85,#ffdb85), var(--cffc64a,#ffc64a))",
        "--inv-gate-ink": "var(--c1b2358,#1b2358)",
        "--inv-button": "var(--c0f6f70,#0f6f70)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "0.75rem",
        "--env-paper": "var(--c0f6f70,#0f6f70)",
        "--env-flap": "var(--c138183,#138183)",
        "--env-liner": "var(--cef6a45,#ef6a45)",
        "--env-ink": "var(--cffffff,#ffffff)",
        "--env-card": "var(--cfff7e3,#fff7e3)",
        "--env-card-ink": "var(--c1b2358,#1b2358)",
      }}
      seal={<FeatherSeal />}
      card={<span className="flex h-full flex-col items-center gap-1 pt-3 font-display text-2xl leading-tight"><FeatherMark className="h-10" />{data.names.join(" & ")}</span>}
    >
      <header className="overflow-hidden bg-[color:var(--cffc64a,#ffc64a)] text-center">
        <div className="mx-auto max-w-lg px-6 pt-12 pb-9">
          <Peacock age={data.detail} className="w-full" />
          <p className="mt-7 text-lg">{data.invitationLine}</p>
          <h1 className="mt-1 text-[clamp(3rem,17vw,5.25rem)] leading-none">{data.names.join(" & ")}</h1>
          {data.detail && <p className="sr-only">{data.detail}</p>}
          <p className="mx-auto mt-4 max-w-[28ch] text-lg">{data.message}</p>
        </div>
      </header>
      <CoverPhoto data={data} />

      <section className="bg-[color:var(--c0f6f70,#0f6f70)] px-6 py-9 text-center text-white">
        <p className="font-display text-3xl leading-tight">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long" })}</p>
        <p className="mt-1 text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
        <Countdown startsAt={data.startsAt} labels={labels} className="mx-auto mt-7 max-w-md" cellClassName="border-l border-white/35 first:border-0" />
      </section>
      <FeatherRow className="block h-12 w-full bg-[color:var(--cffc64a,#ffc64a)]" />

      <div className="mx-auto max-w-lg px-6">
        {data.programme.length > 0 && (
          <section className="pt-12">
            <h2 className="text-4xl">{labels.programme}</h2>
            <ol className="mt-5">
              {data.programme.map((item) => (
                <li key={item.time + item.title} className="grid grid-cols-[2.25rem_1fr] items-center gap-4 border-b-2 border-[color:var(--cffc64a,#ffc64a)] py-4 last:border-0">
                  <FeatherMark className="w-9" />
                  <div>
                    <p className="font-display text-2xl leading-tight">{item.title}</p>
                    <p className="font-semibold text-[color:var(--c0f6f70,#0f6f70)]">{formatTime(item.time, data.language)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="py-12">
          <h2 className="text-4xl">{labels.venue}</h2>
          <p className="mt-3 text-xl font-semibold">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-6"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
          <DressColours data={data} />
        </section>

        <StoryAndPhotos data={data} heading="text-4xl" />
        {showReply && (
          <section className="border-t-2 border-[color:var(--c0f6f70,#0f6f70)] pt-10 pb-28">
            <h2 className="text-4xl">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </section>
        )}
      </div>
    </InvitationShell>
  );
}
