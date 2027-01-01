import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { LeafSeal, TeaHills, TeaLeaf } from "./art";

export default function Kandukara({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cfffaf0,#fffaf0)] text-[color:var(--c17382c,#17382c)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--cfbeacb,#fbeacb), var(--cc9d8bd,#c9d8bd))",
        "--inv-gate-ink": "var(--c17382c,#17382c)",
        "--inv-button": "var(--c17382c,#17382c)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "0.25rem",
        "--env-paper": "var(--c2f6a45,#2f6a45)",
        "--env-flap": "var(--c387850,#387850)",
        "--env-liner": "var(--cf59a4b,#f59a4b)",
        "--env-ink": "var(--cffffff,#ffffff)",
        "--env-card": "var(--cfffaf0,#fffaf0)",
        "--env-card-ink": "var(--c17382c,#17382c)",
      }}
      seal={<LeafSeal />}
      card={<span className="block px-5 pt-6 text-left font-display text-xl leading-tight">{data.names.join(" & ")}</span>}
    >
      <header className="flex min-h-[43rem] flex-col overflow-hidden bg-linear-to-b from-[color:var(--cfbeacb,#fbeacb)] to-[color:var(--cfff5df,#fff5df)]">
        <div className="mx-auto w-full max-w-2xl flex-1 px-6 pt-10 pb-4">
          {data.detail && <p className="mb-7 flex items-center gap-3 text-lg font-semibold"><TeaLeaf className="w-9 shrink-0" />{data.detail}</p>}
          <p className="text-lg">{data.invitationLine}</p>
          <h1 className="mt-2 text-[clamp(2.9rem,15vw,5.25rem)] leading-[1.02]">{data.names.join(" & ")}</h1>
          <p className="mt-5 text-lg font-semibold text-[color:var(--ca84a1c,#a84a1c)]">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          <p className="text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
        </div>
        <TeaHills className="block h-80 w-full md:h-[28rem]" />
      </header>
      <CoverPhoto data={data} className="max-w-2xl" />

      <section className="bg-[color:var(--c17382c,#17382c)] text-[color:var(--cfffaf0,#fffaf0)]">
        <div className="mx-auto max-w-2xl px-6 py-11">
          <p className="max-w-[34ch] font-display text-2xl leading-snug">{data.message}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="mt-8 border-t border-[color:var(--cfffaf0,#fffaf0)]/35 pt-5" cellClassName="text-[color:var(--cfbd9a4,#fbd9a4)]" />
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-6">
        {data.programme.length > 0 && (
          <section className="pt-12">
            <h2 className="text-3xl">{labels.programme}</h2>
            <ol className="mt-4">
              {data.programme.map((item) => (
                <li key={item.time + item.title} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-[color:var(--c17382c,#17382c)]/25 py-4">
                  <span className="min-w-0 text-lg leading-snug">{item.title}</span>
                  <span className="font-semibold text-[color:var(--ca84a1c,#a84a1c)] tabular-nums">{formatTime(item.time, data.language)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="py-12">
          <h2 className="text-3xl">{labels.venue}</h2>
          <p className="mt-3 text-xl font-semibold">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-7"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
          <DressColours data={data} />
        </section>
      </div>

      <StoryAndPhotos data={data} heading="text-3xl" className="mx-auto max-w-2xl px-6" />
      {showReply && (
        <section className="bg-[color:var(--ce7eddc,#e7eddc)]">
          <div className="mx-auto max-w-2xl px-6 pt-12 pb-28">
            <h2 className="text-3xl">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </div>
        </section>
      )}
    </InvitationShell>
  );
}
