import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { Hills, KiteMark, KiteSeal, KiteSky } from "./art";

const MARKS = ["red", "teal", "pink"] as const;

export default function Sarungal({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cfffaf0,#fffaf0)] text-[color:var(--c17324d,#17324d)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--c8fd3ee,#8fd3ee), var(--ce6f7f2,#e6f7f2))",
        "--inv-gate-ink": "var(--c17324d,#17324d)",
        "--inv-button": "var(--c17324d,#17324d)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "1rem",
        "--env-paper": "var(--cffd45c,#ffd45c)",
        "--env-flap": "var(--cffc93c,#ffc93c)",
        "--env-liner": "var(--ce4502e,#e4502e)",
        "--env-ink": "var(--c17324d,#17324d)",
        "--env-card": "var(--cffffff,#ffffff)",
        "--env-card-ink": "var(--c17324d,#17324d)",
      }}
      seal={<KiteSeal />}
      card={<span className="flex h-full flex-col items-center gap-1 pt-3 font-display text-2xl leading-tight"><KiteMark className="h-12" />{data.names.join(" & ")}</span>}
    >
      <header className="overflow-hidden bg-linear-to-b from-[color:var(--c8fd3ee,#8fd3ee)] to-[color:var(--ce6f7f2,#e6f7f2)]">
        <div className="mx-auto max-w-lg text-center">
          <KiteSky age={data.detail} className="w-full" />
          <div className="relative px-6 pb-4">
            <p className="text-lg">{data.invitationLine}</p>
            <h1 className="mt-1 text-[clamp(3rem,18vw,5.5rem)] leading-none">{data.names.join(" & ")}</h1>
            {data.detail && <p className="sr-only">{data.detail}</p>}
            <p className="mx-auto mt-4 max-w-[28ch] text-lg">{data.message}</p>
          </div>
        </div>
        <Hills className="block h-28 w-full md:h-40" />
      </header>
      <CoverPhoto data={data} />

      <div className="mx-auto max-w-lg px-5">
        <section className="relative -mt-6 rounded-[1.5rem] border-3 border-[color:var(--c17324d,#17324d)] bg-white p-6 text-center">
          <p className="font-display text-2xl leading-tight">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          <p className="mt-1 text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="mt-5 gap-2" cellClassName="rounded-xl bg-[color:var(--cffe9a8,#ffe9a8)] py-2" />
        </section>

        {data.programme.length > 0 && (
          <section className="py-12">
            <h2 className="text-4xl">{labels.programme}</h2>
            {/* The kite string joins the programme. */}
            <ol className="mt-6">
              {data.programme.map((item, i) => (
                <li key={item.time + item.title} className="relative grid grid-cols-[3rem_1fr] items-center gap-4 pb-7 before:absolute before:top-4 before:bottom-0 before:left-6 before:border-l-2 before:border-dashed before:border-[color:var(--c17324d,#17324d)]/50 last:pb-0 last:before:hidden">
                  <KiteMark colours={MARKS[i % 3]} className="relative w-12" />
                  <div>
                    <p className="font-semibold text-[color:var(--ca8331a,#a8331a)]">{formatTime(item.time, data.language)}</p>
                    <p className="font-display text-2xl leading-tight">{item.title}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="mb-12 rounded-[1.5rem] bg-[color:var(--cd8f1e4,#d8f1e4)] p-6">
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
          <section className="pb-28">
            <h2 className="text-4xl">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </section>
        )}
      </div>
    </InvitationShell>
  );
}
