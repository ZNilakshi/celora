import type { ReactNode } from "react";
import { Countdown } from "@/components/invitation/countdown";
import { MapPanel } from "@/components/invitation/map-panel";
import { AddToCalendar, CoverPhoto, DressColours, StoryAndPhotos } from "@/components/invitation/more";
import { ReplyForm } from "@/components/invitation/reply-form";
import { formatDate, formatTime, type InvitationData } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";

/** How one design shows the parts below its first screen. All are classes, except `programme`, `mark` and `divider`. */
export type DetailsLook = {
  /** The design's own headings. */ heading: string;
  /** Ground and words of the whole part. */ ground?: string;
  /** Put "text-center" here to centre everything. */ section?: string;
  /** Large words of the message. */ message?: string;
  countdown?: string;
  cell?: string;
  /** "table": time beside the words. "line": marks on a line. "cards": a box for each. "chain": centred, one under the other. */
  programme: "table" | "line" | "cards" | "chain";
  /** Colour of the lines. */ rule: string;
  /** Times and small words. */ accent: string;
  /** The box of a part, for "cards", and of nekath times in "chain". */ card?: string;
  /** Beside a nekath time in "line". */ mark?: ReactNode;
  /** Between the larger parts. */ divider?: ReactNode;
};

function Programme({ data, look }: { data: InvitationData; look: DetailsLook }) {
  const labels = LABELS[data.language];
  const time = (at: string) => formatTime(at, data.language);
  const nekath = <span className={`block text-sm ${look.accent}`}>{labels.nekath}</span>;
  const rows = data.programme;
  if (look.programme === "table") {
    return (
      <ol className={`mt-7 border-t ${look.rule}`}>
        {rows.map((item) => (
          <li key={item.time + item.title} className={`grid grid-cols-[6.75rem_1fr] items-baseline gap-4 border-b py-4 text-left ${look.rule}`}>
            <p className={`font-display text-xl ${look.accent}`}>{time(item.time)}</p>
            <p className="text-lg">{item.title}{item.nekath && nekath}</p>
          </li>
        ))}
      </ol>
    );
  }
  if (look.programme === "line") {
    return (
      <ol className={`mt-7 ml-4 border-l text-left ${look.rule}`}>
        {rows.map((item) => (
          <li key={item.time + item.title} className="relative pb-7 pl-8 last:pb-0">
            <span aria-hidden="true" className={`absolute top-0 left-0 grid size-9 -translate-x-1/2 place-items-center ${look.accent}`}>{item.nekath && look.mark ? look.mark : <span className="size-2.5 rounded-full bg-current" />}</span>
            <p className="font-display text-2xl leading-tight">{item.title}</p>
            <p className="mt-1">{time(item.time)}</p>
            {item.nekath && nekath}
          </li>
        ))}
      </ol>
    );
  }
  if (look.programme === "cards") {
    return (
      <ol className="mt-7 grid grid-cols-2 gap-3 text-left">
        {rows.map((item) => (
          <li key={item.time + item.title} className={`flex min-h-36 flex-col justify-between gap-3 p-4 last:odd:col-span-2 last:odd:min-h-0 ${look.card ?? ""}`}>
            <p className={`font-display text-xl ${look.accent}`}>{time(item.time)}</p>
            <p className="text-lg leading-snug">{item.title}{item.nekath && nekath}</p>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ol className="mt-7 grid justify-items-center text-center">
      {rows.map((item) => (
        <li key={item.time + item.title} className="group grid justify-items-center">
          <span aria-hidden="true" className={`h-7 border-l group-first:hidden ${look.rule}`} />
          <div className={item.nekath ? `my-1 px-7 py-3 ${look.card ?? ""}` : "py-1"}>
            <p className="font-display text-2xl">{time(item.time)}</p>
            <p>{item.title}</p>
            {item.nekath && nekath}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Everything below the first screen of an invitation, in the same order for every design that uses it. */
export function Details({ data, showReply, look }: { data: InvitationData; showReply: boolean; look: DetailsLook }) {
  const labels = LABELS[data.language];
  const { heading, section = "" } = look;
  const inner = `mx-auto max-w-lg px-6 ${section}`;
  return (
    <div className={look.ground}>
      <CoverPhoto data={data} />
      <section className={`${inner} py-14`}>
        <p className={look.message ?? "font-display text-2xl leading-snug"}>{data.message}</p>
        <p className={`mt-10 mb-4 ${look.accent}`}>{labels.countdown}</p>
        <Countdown startsAt={data.startsAt} labels={labels} className={look.countdown} cellClassName={look.cell} />
      </section>
      {data.programme.length > 0 && (
        <section className={`${inner} pb-14`}>
          <h2 className={heading}>{labels.programme}</h2>
          <Programme data={data} look={look} />
        </section>
      )}
      {look.divider}
      <section className={`${inner} py-14`}>
        <h2 className={heading}>{labels.venue}</h2>
        <p className="mt-4 text-xl font-semibold">{data.venue.name}</p>
        <p className="mb-6">{data.venue.address}</p>
        <MapPanel query={data.venue.mapQuery} title={data.venue.name} showLabel={labels.showMap} directionsLabel={labels.directions} />
        <AddToCalendar data={data} />
        {data.dressCode && <p className="mt-8"><strong>{labels.dressCode}:</strong> {data.dressCode}</p>}
        <DressColours data={data} />
      </section>
      <StoryAndPhotos data={data} heading={heading} className={inner} />
      {showReply && (
        <>
          {look.divider}
          <section className={`${inner} pt-12 pb-28`}>
            <h2 className={heading}>{labels.reply}</h2>
            <p className="mt-2 mb-6">{labels.replyBy}: {formatDate(data.replyBy, data.language, { day: "numeric", month: "long", year: "numeric" })}</p>
            <ReplyForm guest={data.guest} labels={labels} />
          </section>
        </>
      )}
    </div>
  );
}

/** "Saturday, 20 November 2027" and "9.00 am, The Lakeside Hall", for the first screen. */
export const longDate = (data: InvitationData) => formatDate(data.startsAt, data.language, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
export const timeAndPlace = (data: InvitationData) => `${formatTime(data.startsAt.slice(11, 16), data.language)}, ${data.venue.name}`;
