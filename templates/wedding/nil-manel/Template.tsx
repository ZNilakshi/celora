import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { LilyMark, LilySeal, Tank } from "./art";

export default function NilManel({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--c1b2458,#1b2458)] text-[color:var(--cf2f0ff,#f2f0ff)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--c141a45,#141a45), var(--c3a3f8c,#3a3f8c) 60%, var(--c6d68b8,#6d68b8))",
        "--inv-gate-ink": "var(--cf2f0ff,#f2f0ff)",
        "--inv-button": "var(--cd8d1ff,#d8d1ff)",
        "--inv-button-ink": "var(--c1b2458,#1b2458)",
        "--inv-radius": "999px",
        "--env-paper": "var(--ce9e6fb,#e9e6fb)",
        "--env-flap": "var(--cd9d4f6,#d9d4f6)",
        "--env-liner": "var(--c5a5cc4,#5a5cc4)",
        "--env-ink": "var(--c1b2458,#1b2458)",
        "--env-card": "var(--c232d6b,#232d6b)",
        "--env-card-ink": "var(--cf2f0ff,#f2f0ff)",
      }}
      seal={<LilySeal />}
      card={
        <span className="flex h-full flex-col items-center pt-3 font-display text-xl leading-tight">
          <LilyMark id="nm-card" className="w-16" />
          {data.names.join(" & ")}
        </span>
      }
    >
      <header className="bg-linear-to-b from-[color:var(--c141a45,#141a45)] via-[color:var(--c3a3f8c,#3a3f8c)] to-[color:var(--c8b7fc4,#8b7fc4)] text-center">
        <div className="mx-auto flex max-w-lg flex-col items-center px-6 pt-12 pb-6">
          <span aria-hidden="true" className="size-16 rounded-full bg-[color:var(--cfdf6dc,#fdf6dc)] shadow-[0_0_60px_18px_rgb(253_246_220/0.28)]" />
          <p className="mt-9">{data.invitationLine}</p>
          <h1 className="mt-3 text-[clamp(2.4rem,13vw,4rem)] leading-tight">
            {data.names.map((name, i) => (
              <span key={i} className="block">{i > 0 && "& "}{name}</span>
            ))}
          </h1>
          <p className="mt-4 text-lg">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
      </header>
      <div className="bg-[linear-gradient(var(--c8b7fc4,#8b7fc4)_28%,var(--c1b2458,#1b2458)_28%)]"><Tank className="block h-64 w-full md:h-96" /></div>

      <CoverPhoto data={data} />
      <div className="mx-auto max-w-lg px-6">
        <section className="py-10 text-center">
          <p className="font-display text-2xl leading-snug">{data.message}</p>
          <p className="mt-10 mb-4 text-[color:var(--ccfc8ff,#cfc8ff)]">{labels.countdown}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="gap-2" cellClassName="aspect-square justify-center rounded-full border border-[color:var(--cb7a8f0,#b7a8f0)]/60" />
        </section>

        <section className="py-10">
          <h2 className="text-center text-3xl">{labels.programme}</h2>
          <ol className="mt-6">
            {data.programme.map((item) => (
              <li key={item.time + item.title} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b border-[color:var(--cb7a8f0,#b7a8f0)]/30 py-4 last:border-0">
                <p className="font-display text-xl text-[color:var(--cd8d1ff,#d8d1ff)]">{formatTime(item.time, data.language)}</p>
                <div>
                  <p className="text-lg">{item.title}</p>
                  {item.nekath && <p className="text-sm text-[color:var(--cf6d879,#f6d879)]">{labels.nekath}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="py-10 text-center">
          <LilyMark id="nm-venue" className="mx-auto w-28" />
          <h2 className="mt-4 text-3xl">{labels.venue}</h2>
          <p className="mt-3 text-xl">{data.venue.name}</p>
          <p className="mb-6 text-[color:var(--ccfc8ff,#cfc8ff)]">{data.venue.address}</p>
          <div className="[--inv-radius:1.5rem]">
            <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
            <AddToCalendar data={data} />
          </div>
          {data.dressCode && <p className="mt-8"><span className="text-[color:var(--ccfc8ff,#cfc8ff)]">{labels.dressCode}:</span> {data.dressCode}</p>}
          <DressColours data={data} />
        </section>

        <StoryAndPhotos data={data} heading="text-center text-3xl" />
        {showReply && (
            <section className="pt-8 pb-28 [--inv-radius:1.5rem]">
              <h2 className="text-center text-3xl">{labels.reply}</h2>
              <p className="mt-2 mb-6 text-center text-[color:var(--ccfc8ff,#cfc8ff)]">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
              <ReplyForm guest={data.guest} labels={labels} />
            </section>
        )}
      </div>
    </InvitationShell>
  );
}
