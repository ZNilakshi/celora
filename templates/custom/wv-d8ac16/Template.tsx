import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { AraliyaShapes, FallenFlowers, FlowerMark, Spray } from "./art";

export default function Araliya({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--cdcead6,#dcead6)] text-[color:var(--c1d3b2a,#1d3b2a)]"
      colours={{
        "--inv-gate": "linear-gradient(var(--cc5dcbf,#c5dcbf), var(--ce6f0e1,#e6f0e1))",
        "--inv-gate-ink": "var(--c1d3b2a,#1d3b2a)",
        "--inv-button": "var(--c1d5136,#1d5136)",
        "--inv-button-ink": "var(--cffffff,#ffffff)",
        "--inv-radius": "1.5rem",
        "--env-paper": "var(--cfffdfb,#fffdfb)",
        "--env-flap": "var(--cfbeef2,#fbeef2)",
        "--env-liner": "var(--cd987a6,#d987a6)",
        "--env-ink": "var(--c1d3b2a,#1d3b2a)",
        "--env-card": "var(--ceef6ea,#eef6ea)",
        "--env-card-ink": "var(--c1d3b2a,#1d3b2a)",
      }}
      seal={<FlowerMark className="size-full" />}
      card={<span className="block px-5 pt-5 text-left font-display text-2xl leading-tight">{data.names.join(" & ")}</span>}
      backdrop={
        <>
          <AraliyaShapes />
          <Spray className="absolute -top-10 -right-16 w-80" />
        </>
      }
    >
      <div className="mx-auto max-w-lg">
        <header className="relative px-6 pt-64 pb-12">
          <Spray className="absolute -top-8 -right-14 w-[23rem] max-w-[105%]" />
          <p className="relative">{data.invitationLine}</p>
          <h1 className="relative mt-3 text-[clamp(2.75rem,16vw,4.75rem)] leading-[1.02]">
            {data.names.map((name, i) => (
              <span key={i} className="block">{i > 0 && <span className="text-[color:var(--cc2477c,#c2477c)]">&amp; </span>}{name}</span>
            ))}
          </h1>
          <p className="mt-6 max-w-[26ch] text-lg">{data.message}</p>
        </header>
        <CoverPhoto data={data} />

        <section className="mx-4 mt-4 grid grid-cols-[auto_1fr] items-center gap-5 rounded-[2rem] bg-white px-6 py-7">
          <p className="font-display text-7xl leading-none text-[color:var(--cb03a6c,#b03a6c)]">{formatDate(data.startsAt, data.language, { day: "numeric" })}</p>
          <div>
            <p className="font-display text-2xl leading-tight">{formatDate(data.startsAt, data.language, { month: "long", year: "numeric" })}</p>
            <p>{formatDate(data.startsAt, data.language, { weekday: "long" })}, {formatTime(data.startsAt.slice(11, 16), data.language)}</p>
          </div>
          <Countdown startsAt={data.startsAt} labels={labels} className="col-span-2 rounded-2xl bg-[color:var(--ceef6ea,#eef6ea)] py-3" />
        </section>

        <section className="px-6 py-14">
          <h2 className="text-4xl">{labels.programme}</h2>
          <ol className="mt-6 grid gap-5">
            {data.programme.map((item) => (
              <li key={item.time + item.title} className="grid grid-cols-[2rem_1fr] gap-x-3">
                {item.nekath ? <FlowerMark className="size-8" /> : <span aria-hidden="true" className="mx-auto mt-2.5 size-2.5 rounded-full bg-[color:var(--c5f9468,#5f9468)]" />}
                <div>
                  <p className="text-lg font-semibold">{item.title}</p>
                  <p>{formatTime(item.time, data.language)}{item.nekath && <span className="text-[color:var(--c97305b,#97305b)]"> ({labels.nekath})</span>}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <FallenFlowers className="w-full px-4" />
        <section className="rounded-t-[2.5rem] bg-white px-6 pt-12 pb-12">
          <h2 className="text-4xl">{labels.venue}</h2>
          <p className="mt-4 text-xl font-semibold">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && <p className="mt-7"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
          <DressColours data={data} />
        </section>

        <StoryAndPhotos data={data} heading="text-4xl" className="bg-white px-6" />
        {showReply && (
            <section className="bg-white px-6 pb-28">
              <h2 className="border-t border-[color:var(--c5f9468,#5f9468)]/40 pt-10 text-4xl">{labels.reply}</h2>
              <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
              <ReplyForm guest={data.guest} labels={labels} />
            </section>
        )}
      </div>
    </InvitationShell>
  );
}
