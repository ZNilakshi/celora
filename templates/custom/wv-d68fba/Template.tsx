import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { BirdPair, ChickSeal, EggMark, LeafEdge, NestScene } from "./art";

export default function WeaverNest({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--ccfe6ee,#cfe6ee)] text-[color:var(--c143b36,#143b36)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--ccfe6ee,#cfe6ee), var(--ca9d2dd,#a9d2dd))",
        "--inv-gate-ink": "var(--c143b36,#143b36)",
        "--inv-button": "var(--ca02a58,#a02a58)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "1rem",
        "--env-paper": "var(--c2a7a5c,#2a7a5c)",
        "--env-flap": "var(--c1f6a4f,#1f6a4f)",
        "--env-liner": "var(--cf8c834,#f8c834)",
        "--env-ink": "var(--cffffff,#ffffff)",
        "--env-card": "var(--cffffff,#ffffff)",
        "--env-card-ink": "var(--c143b36,#143b36)",
      }}
      seal={<ChickSeal />}
      card={<span className="flex h-full flex-col items-center gap-1 pt-3 font-display text-xl leading-tight"><EggMark className="w-12" />{data.names.join(" & ")}</span>}
    >
      <header className="text-center">
        <NestScene className="mx-auto block w-full max-w-md" />
        <div className="mx-auto max-w-lg px-6 pt-8 pb-12">
          <p className="text-lg">{data.invitationLine}</p>
          <h1 className="mt-2 text-[clamp(2.6rem,14vw,4.5rem)] leading-[1.05] text-[color:var(--ca02a58,#a02a58)]">
            {data.names.map((name, i) => <span key={i} className="block">{i > 0 && "& "}{name}</span>)}
          </h1>
          <p className="mx-auto mt-5 max-w-[26ch] text-balance font-display text-2xl leading-snug">{data.message}</p>
        </div>
      </header>
      <CoverPhoto data={data} />

      <section className="bg-[color:var(--cf8c834,#f8c834)] px-6 py-10">
        <div className="mx-auto max-w-lg">
          <p className="font-display text-[2rem] leading-tight">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long" })}</p>
          <p className="mt-2 text-lg font-semibold">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="mt-7 gap-2 text-center" cellClassName="aspect-[4/5] justify-center rounded-[50%/58%_58%_42%_42%] bg-white" />
        </div>
      </section>

      <div className="bg-white">
        <LeafEdge />
        <div className="px-6 pt-10"><div className="mx-auto max-w-lg">
          {data.programme.length > 0 && (
            <section className="pb-14">
              <h2 className="text-3xl">{labels.programme}</h2>
              <ol className="mt-6 grid gap-6">
                {data.programme.map((item) => (
                  <li key={item.time + item.title} className="grid grid-cols-[3.5rem_1fr] items-center gap-4">
                    <EggMark className="w-14" />
                    <div>
                      <p className="font-display text-2xl leading-tight">{item.title}</p>
                      <p>{formatTime(item.time, data.language)}</p>
                    </div>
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
        </div></div>
      </div>

      <div className="bg-[color:var(--ccfe6ee,#cfe6ee)] px-6 pt-10 pb-28">
        <div className="mx-auto max-w-lg">
          <BirdPair className="mx-auto w-60" />
          <StoryAndPhotos data={data} heading="text-3xl" />
          {showReply && (
            <section className="pt-8">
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
