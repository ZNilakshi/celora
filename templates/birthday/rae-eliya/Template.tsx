import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { BulbArch, CandleSeal, Lights } from "./art";

export default function RaeEliya({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--c34102b,#34102b)] text-center text-[color:var(--cffeedd,#ffeedd)]"
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 30%, var(--c6b2147,#6b2147), var(--c210818,#210818))",
        "--inv-gate-ink": "var(--cffeedd,#ffeedd)",
        "--inv-button": "var(--cffbf5e,#ffbf5e)",
        "--inv-button-ink": "var(--c34102b,#34102b)",
        "--inv-radius": "0.75rem",
        "--env-paper": "var(--cf3c9b4,#f3c9b4)",
        "--env-flap": "var(--ceab49b,#eab49b)",
        "--env-liner": "var(--ca83f4d,#a83f4d)",
        "--env-ink": "var(--c34102b,#34102b)",
        "--env-card": "var(--c210818,#210818)",
        "--env-card-ink": "var(--cffbf5e,#ffbf5e)",
      }}
      seal={<CandleSeal />}
      card={<span className="block border-t-4 border-dotted border-[color:var(--cffbf5e,#ffbf5e)] pt-6 font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
      backdrop={<Lights className="absolute inset-x-0 top-0 w-full" />}
    >
      <header className="relative overflow-hidden pb-12">
        <Lights className="absolute inset-x-0 top-0 mx-auto w-full max-w-3xl" />
        <div className="relative mx-auto max-w-md px-6 pt-20">
          <BulbArch age={data.detail} className="mx-auto w-[min(76%,18rem)]" />
          <p className="mt-8 text-lg">{data.invitationLine}</p>
          <h1 className="mt-2 text-[clamp(2.75rem,15vw,4.5rem)] leading-tight text-[color:var(--cffbf5e,#ffbf5e)]">{data.names.join(" & ")}</h1>
          {data.detail && <p className="sr-only">{data.detail}</p>}
          <p className="mx-auto mt-4 max-w-[30ch] text-lg">{data.message}</p>
        </div>
      </header>
      <CoverPhoto data={data} />

      <section className="bg-[color:var(--cffbf5e,#ffbf5e)] px-6 py-9 text-[color:var(--c34102b,#34102b)]">
        <p className="font-display text-3xl leading-tight">{formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long" })}</p>
        <p className="mt-1 text-lg">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
      </section>

      <div className="mx-auto max-w-md px-6">
        <section className="py-12">
          <p className="mb-4">{labels.countdown}</p>
          <Countdown startsAt={data.startsAt} labels={labels} cellClassName="text-[color:var(--cffd9a0,#ffd9a0)]" />
        </section>

        {data.programme.length > 0 && (
          <section className="rounded-3xl bg-[color:var(--c4a1a3d,#4a1a3d)] px-5 py-9">
            <h2 className="text-3xl text-[color:var(--cffbf5e,#ffbf5e)]">{labels.programme}</h2>
            <ol className="mt-5 text-left">
              {data.programme.map((item) => (
                <li key={item.time + item.title} className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-t-2 border-dotted border-[color:var(--cffbf5e,#ffbf5e)]/50 py-3.5 first:border-0">
                  <span className="min-w-0 text-lg">{item.title}</span>
                  <span className="font-display text-xl text-[color:var(--cffbf5e,#ffbf5e)]">{formatTime(item.time, data.language)}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="py-14">
          <h2 className="text-3xl text-[color:var(--cffbf5e,#ffbf5e)]">{labels.venue}</h2>
          <p className="mt-3 text-xl">{data.venue.name}</p>
          <p className="mb-6">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-8"><strong className="block font-display text-xl font-normal text-[color:var(--cffbf5e,#ffbf5e)]">{labels.dressCode}</strong>{data.dressCode}</p>}
          <DressColours data={data} />
        </section>

        <StoryAndPhotos data={data} heading="text-3xl text-[color:var(--cffbf5e,#ffbf5e)]" />
        {showReply && (
          <section className="border-t-2 border-dotted border-[color:var(--cffbf5e,#ffbf5e)]/50 pt-12 pb-28">
            <h2 className="text-3xl text-[color:var(--cffbf5e,#ffbf5e)]">{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </section>
        )}
      </div>
    </InvitationShell>
  );
}
