import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { Clouds, Mobile, MoonSeal, StarMark } from "./art";

const STARS = ["var(--cf0b86a,#f0b86a)", "var(--cf7a9b8,#f7a9b8)", "var(--c8fcdbd,#8fcdbd)"];

export default function Sihina({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-white text-[color:var(--c35284f,#35284f)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--ccfc0ec,#cfc0ec), var(--cf3eefb,#f3eefb))",
        "--inv-gate-ink": "var(--c35284f,#35284f)",
        "--inv-button": "var(--c5d3b86,#5d3b86)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "999px",
        "--env-paper": "var(--cffffff,#ffffff)",
        "--env-flap": "var(--cf6f1fd,#f6f1fd)",
        "--env-liner": "var(--cb79be0,#b79be0)",
        "--env-ink": "var(--c35284f,#35284f)",
        "--env-card": "var(--cfff6dd,#fff6dd)",
        "--env-card-ink": "var(--c35284f,#35284f)",
      }}
      seal={<MoonSeal />}
      card={<span className="block pt-6 font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="overflow-hidden bg-linear-to-b from-[color:var(--cd9ccf1,#d9ccf1)] to-[color:var(--cf3eefb,#f3eefb)] text-center">
        <div className="mx-auto max-w-lg">
          <Mobile className="w-full" />
          <div className="px-6 pb-6">
            <p>{data.invitationLine}</p>
            <h1 className="mt-2 text-[clamp(2.6rem,14vw,4.25rem)] leading-tight">{data.names.join(" & ")}</h1>
            <p className="mt-4 text-lg font-semibold">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
            <p className="text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
          </div>
        </div>
        <Clouds className="block h-16 w-full md:h-24" />
      </header>
      <CoverPhoto data={data} />

      <div className="mx-auto max-w-lg px-6">
        <section className="py-8">
          <p className="font-display text-3xl leading-snug">{data.message}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="mt-9 border-y border-[color:var(--cb79be0,#b79be0)] py-4" />
        </section>

        {data.programme.length > 0 && (
          <section className="py-10">
            <h2 className="text-3xl">{labels.programme}</h2>
            <ol className="mt-5 grid gap-3">
              {data.programme.map((item, i) => (
                <li key={item.time + item.title} className="grid grid-cols-[2.25rem_1fr] items-center gap-4 rounded-3xl bg-[color:var(--cf3eefb,#f3eefb)] px-5 py-4">
                  <StarMark fill={STARS[i % 3]} className="w-9" />
                  <div><p className="text-lg leading-snug font-semibold">{item.title}</p><p>{formatTime(item.time, data.language)}</p></div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="py-10 [--inv-radius:1.5rem]">
          <h2 className="text-3xl">{labels.venue}</h2>
          <p className="mt-3 text-xl font-semibold">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-7"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
          <DressColours data={data} />
        </section>

        <StoryAndPhotos data={data} heading="text-3xl" />
        {showReply && (
          <section className="border-t border-[color:var(--cb79be0,#b79be0)] pt-10 pb-28 [--inv-radius:1.5rem]">
            <h2 className="text-3xl">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </section>
        )}
      </div>
    </InvitationShell>
  );
}
