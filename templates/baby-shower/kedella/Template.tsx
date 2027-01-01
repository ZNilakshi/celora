import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { Branch, LeafMark, NestSeal } from "./art";

export default function Kedella({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[#fffaf5] text-[#43283a]"
      colours={{
        "--inv-gate": "linear-gradient(#fde2da, #fff3e6)",
        "--inv-gate-ink": "#43283a",
        "--inv-button": "#1f7377",
        "--inv-button-ink": "#ffffff",
        "--inv-radius": "1.25rem",
        "--env-paper": "#f6b9ae",
        "--env-flap": "#f3aa9d",
        "--env-liner": "#2f8f95",
        "--env-ink": "#43283a",
        "--env-card": "#fffaf5",
        "--env-card-ink": "#43283a",
      }}
      seal={<NestSeal />}
      card={<span className="block pt-6 font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="overflow-hidden bg-[#fde2da] text-center">
        <div className="mx-auto max-w-lg px-6 pt-14">
          <p className="text-lg">{data.invitationLine}</p>
          <h1 className="mt-2 text-[clamp(2.75rem,15vw,4.5rem)] leading-[1.08]">{data.names.join(" & ")}</h1>
        </div>
        <Branch className="mx-auto w-full max-w-lg" />
        <p className="mx-auto max-w-[26ch] px-6 pt-4 pb-10 font-display text-2xl leading-snug">{data.message}</p>
      </header>
      <CoverPhoto data={data} />

      <div className="mx-auto max-w-lg px-6">
        <section className="py-10 text-center">
          <p className="font-display text-3xl leading-tight text-[#1f7377]">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          <p className="mt-2 text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="mt-8 gap-2" cellClassName="rounded-2xl bg-[#fde2da] py-3" />
        </section>

        {data.programme.length > 0 && (
          <section className="py-8">
            <h2 className="text-3xl">{labels.programme}</h2>
            {/* The programme grows along a stem. */}
            <ol className="mt-5 ml-5 border-l-4 border-[#7a5240]">
              {data.programme.map((item, i) => (
                <li key={item.time + item.title} className="relative pb-7 pl-9 last:pb-1">
                  <LeafMark flower={i % 2 === 0} className="absolute top-1 -left-[1.45rem] w-11" />
                  <p className="text-lg leading-snug font-semibold">{item.title}</p>
                  <p>{formatTime(item.time, data.language)}</p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="py-10">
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
        <section className="bg-[#dcefeb]">
          <div className="mx-auto max-w-lg px-6 pt-12 pb-28">
            <h2 className="text-3xl">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </div>
        </section>
      )}
    </InvitationShell>
  );
}
