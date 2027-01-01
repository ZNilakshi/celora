import { ClothesRail } from "@/components/invitation/clothes";
import { calendarEvent, calendarFileUrl, googleCalendarUrl } from "@/lib/calendar";
import { EVENT_KINDS } from "@/lib/event-types";
import { cleanPhone } from "@/lib/guests";
import type { InvitationData } from "@/lib/invitation";
import { LABELS } from "@/lib/labels";

// Parts that every design shares. Each takes its colours from the design, and shows nothing when the host left it empty.
type Props = { data: InvitationData; /** Width, padding and ground, to match the parts around it. */ className?: string };
const button = "inline-flex min-h-12 items-center justify-center rounded-(--inv-radius) px-5 font-semibold";

/** The couple, from side to side. Lazy, so that the page counts as loaded before its photo. */
export function CoverPhoto({ data, className = "max-w-lg" }: Props) {
  // eslint-disable-next-line @next/next/no-img-element -- already made smaller on the host's phone
  return data.cover ? <img data-cover="" loading="lazy" src={data.cover} alt={data.names.join(" & ")} className={`mx-auto block aspect-4/5 w-full rounded-none! object-cover ${className}`} /> : null;
}

export function AddToCalendar({ data, className = "" }: Props) {
  const labels = LABELS[data.language];
  const event = calendarEvent(data, data.eventType === "corporate" ? data.names.join(" & ") : `${data.names.join(" & ")}: ${EVENT_KINDS[data.eventType].label}`);
  return (
    <div className={`mt-7 ${className}`}>
      <p className="mb-3 font-semibold">{labels.addToCalendar}</p>
      <div className="flex flex-wrap gap-3 in-[.text-center]:justify-center">
        <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={`${button} border border-current`}>Google</a>
        <a href={calendarFileUrl(event)} className={`${button} border border-current`}>iPhone, Outlook</a>
      </div>
    </div>
  );
}

/** What to wear: the clothes on a rail, then the colours. */
export function DressColours({ data, className = "" }: Props) {
  const labels = LABELS[data.language];
  const colours = data.dressColours ?? [], clothes = data.clothes ?? [];
  if (!colours.length && !clothes.length) return null;
  return (
    <div className={`mt-4 ${className}`}>
      {!data.dressCode && <p>{labels.dressCode}</p>}
      {clothes.length > 0 && <ClothesRail clothes={clothes} colours={colours} language={data.language} />}
      {colours.length > 0 && <>
        <p className={clothes.length || !data.dressCode ? "mt-5" : ""}>{labels.colours}</p>
        <ul className="mt-3 flex flex-wrap gap-3 in-[.text-center]:justify-center">
          {colours.map((colour, i) => <li key={i} style={{ backgroundColor: colour }} className="size-12 rounded-full ring-1 ring-current/30"><span className="sr-only">{colour}</span></li>)}
        </ul>
      </>}
    </div>
  );
}

/** The first photo is wide, then pairs. A photo without a partner is wide again, and videos always are. */
export function wideFiles(files: { kind: "image" | "video" }[]) {
  const wide: boolean[] = [];
  let second = false; // the place beside the photo before
  files.forEach(({ kind }, i) => {
    const isWide = !second && (kind === "video" || i === 0 || files[i + 1]?.kind !== "image");
    wide.push(isWide);
    second = !isWide && !second;
  });
  return wide;
}

export function StoryAndPhotos({ data, className = "", heading }: Props & { /** Classes of the design's own headings. */ heading: string }) {
  const labels = LABELS[data.language];
  const files = data.gallery ?? [];
  const wide = wideFiles(files);
  return (
    <>
      {data.story && <section className={`pb-14 ${className}`}><h2 className={heading}>{labels.story}</h2><p className="mt-4 text-lg leading-relaxed whitespace-pre-line">{data.story}</p></section>}
      {files.length > 0 && (
        <section className={`pb-14 ${className}`}>
          <h2 className={heading}>{labels.gallery}</h2>
          <ul className="mt-5 grid grid-cols-2 gap-2">
            {files.map(({ src, kind }, i) => (
                <li key={src} className={wide[i] ? "col-span-2" : ""}>
                  {kind === "video"
                    ? <video src={src} controls playsInline preload="metadata" aria-label={`${labels.gallery} ${i + 1}`} className="max-h-[80svh] w-full bg-black" />
                    // eslint-disable-next-line @next/next/no-img-element -- already made smaller on the host's phone
                    : <img src={src} alt={`${labels.gallery} ${i + 1}`} loading="lazy" className={`w-full rounded-none! object-cover ${wide[i] ? "aspect-3/2" : "aspect-4/5"}`} />}
                </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** The end of every invitation: the thank-you words, and who to ask. */
export function Closing({ data }: Props) {
  const labels = LABELS[data.language];
  const contacts = data.contacts ?? [];
  if (!data.thanks && !contacts.length) return null;
  return (
    <footer className="bg-(--env-card) px-6 pt-16 pb-28 text-center text-(--env-card-ink)">
      <div className="mx-auto grid max-w-md gap-12">
        {contacts.length > 0 && (
          <section>
            <h2 className="text-2xl">{labels.contact}</h2>
            <ul className="mt-5 grid gap-6">
              {contacts.map(({ name, phone }) => (
                <li key={phone + name}>
                  <p className="mb-3 text-lg">{name && <span className="font-semibold">{name}, </span>}{phone}</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    <a href={`https://wa.me/${cleanPhone(phone)}`} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name || phone}`} className={`${button} bg-(--env-card-ink) text-(--env-card)`}>WhatsApp</a>
                    <a href={`tel:+${cleanPhone(phone)}`} aria-label={`${labels.call} ${name || phone}`} className={`${button} border border-current`}>{labels.call}</a>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
        {data.thanks && <div><p className="font-display text-3xl leading-snug text-balance whitespace-pre-line">{data.thanks}</p><p className="mt-5 text-lg">{data.names.join(" & ")}</p></div>}
      </div>
    </footer>
  );
}
