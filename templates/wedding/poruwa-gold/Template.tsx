import { Countdown } from "@/components/invitation/countdown";
import { InvitationShell } from "@/components/invitation/invitation-shell";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";
import type { TemplateProps } from "@/lib/templates";
import { LampSeal, PetalBorder, Poruwa } from "./art";

function Names({ names, className }: { names: string[]; className: string }) {
  return (
    <>
      {names.map((name, i) => (
        <span key={i} className="block">
          {i > 0 && <span className="block text-[0.55em] leading-snug text-[color:var(--cd9b566,#d9b566)]">&amp;</span>}
          <span className={className}>{name}</span>
        </span>
      ))}
    </>
  );
}

export default function PoruwaGold({ data, showReply = true, extra }: TemplateProps) {
  const labels = LABELS[data.language];
  const date = formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <InvitationShell
      data={data}
      extra={extra}
      className="bg-[color:var(--c4b101d,#4b101d)] text-center text-[color:var(--cfbf1dc,#fbf1dc)]"
      colours={{
        "--inv-gate": "radial-gradient(circle at 50% 40%, var(--c7d2032,#7d2032), var(--c3a0b16,#3a0b16))",
        "--inv-gate-ink": "var(--cfbf1dc,#fbf1dc)",
        "--inv-button": "var(--c5a1322,#5a1322)",
        "--inv-button-ink": "var(--cfbf1dc,#fbf1dc)",
        "--inv-radius": "0.375rem",
        "--env-paper": "var(--cf6e9cb,#f6e9cb)",
        "--env-flap": "var(--cefdcb2,#efdcb2)",
        "--env-liner": "var(--c8d6420,#8d6420)",
        "--env-ink": "var(--c4b101d,#4b101d)",
        "--env-card": "var(--c5a1322,#5a1322)",
        "--env-card-ink": "var(--cf1d898,#f1d898)",
      }}
      seal={<LampSeal />}
      card={
        <span className="flex h-full flex-col justify-start border-2 border-[color:var(--cc79c45,#c79c45)] pt-4 font-display text-2xl leading-tight">
          <Names names={data.names} className="" />
        </span>
      }
    >
      <header className="mx-auto max-w-md px-2 pt-6 pb-10">
        <div className="relative">
          <Poruwa />
          <div className="absolute inset-x-[21%] top-[43%] bottom-[13%] flex flex-col items-center justify-center gap-3">
            <p className="text-sm leading-snug">{data.invitationLine}</p>
            <h1 className="text-[clamp(1.7rem,9vw,2.5rem)] leading-tight text-[color:var(--cf6dfa5,#f6dfa5)]">
              <Names names={data.names} className="" />
            </h1>
          </div>
        </div>
        <p className="mt-7 font-display text-2xl text-[color:var(--cf6dfa5,#f6dfa5)]">{date}</p>
        <p className="mt-1">{formatTime(data.startsAt.slice(11, 16), data.language)}, {data.venue.name}</p>
      </header>
      <CoverPhoto data={data} />

      <PetalBorder id="pg-border-top" />

      <div className="bg-[color:var(--cfbf3e0,#fbf3e0)] text-[color:var(--c43121c,#43121c)]">
        <section className="mx-auto max-w-md px-6 py-12">
          <p className="font-display text-2xl leading-snug">{data.message}</p>
          <p className="mt-10 mb-3">{labels.countdown}</p>
          <Countdown startsAt={data.startsAt} labels={labels} className="border-y-2 border-[color:var(--cc79c45,#c79c45)] py-4" cellClassName="border-l border-[color:var(--cc79c45,#c79c45)]/60 first:border-0" />
        </section>

        <section className="mx-auto max-w-md px-6 pb-12">
          <h2 className="text-3xl">{labels.programme}</h2>
          <ol className="mt-6 grid justify-items-center">
            {data.programme.map((item) => (
              <li key={item.time + item.title} className="group grid justify-items-center">
                <span aria-hidden="true" className="h-6 w-px bg-[color:var(--cc79c45,#c79c45)] group-first:hidden" />
                <div className={item.nekath ? "my-1 border-y-4 border-double border-[color:var(--cc79c45,#c79c45)] bg-[color:var(--c5a1322,#5a1322)] px-7 py-3 text-[color:var(--cfbf1dc,#fbf1dc)]" : "py-1"}>
                  <p className="font-display text-xl">{formatTime(item.time, data.language)}</p>
                  <p>{item.title}</p>
                  {item.nekath && <p className="text-sm text-[color:var(--cf1d898,#f1d898)]">{labels.nekath}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-md px-6 pb-14">
          <h2 className="text-3xl">{labels.venue}</h2>
          <p className="mt-3 text-xl">{data.venue.name}</p>
          <p className="mb-5">{data.venue.address}</p>
          <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
          <AddToCalendar data={data} />
          {data.dressCode && (
            <p className="mt-8"><strong className="block font-display text-xl font-normal">{labels.dressCode}</strong>{data.dressCode}</p>
          )}
          <DressColours data={data} />
        </section>

        <StoryAndPhotos data={data} heading="text-3xl" className="mx-auto max-w-md px-6" />
        {showReply && (
          <>
            <PetalBorder id="pg-border-reply" />
            <section className="mx-auto max-w-md px-6 pt-10 pb-24">
              <h2 className="text-3xl">{labels.reply}</h2>
              <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
              <ReplyForm guest={data.guest} labels={labels} />
            </section>
          </>
        )}
      </div>
    </InvitationShell>
  );
}
