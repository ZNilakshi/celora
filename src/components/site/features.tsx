"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AlbumPreview } from "@/components/albums/album-gallery";
import { Araliya, BabyShoes, Balloon, Betel, Cake, Camera, Heart, Jasmine, Letter, Note, Pen, Print, Rings, Sprig, Tea } from "@/components/site/objects";
import { PhonePreview } from "@/components/site/phone-preview";
import { EnvelopeScene, PlayMark, Scene, Thing } from "@/components/site/scene";
import { HallPicture } from "@/components/seating/hall-picture";
import { PauseIcon } from "@/components/ui/icons";
import { templates } from "@/generated/templates";
import { hallPlan } from "@/lib/halls";
import { ALBUM_SAMPLES } from "@/lib/albums";
import { TEMPLATE_CATEGORIES, type TemplateEntry } from "@/lib/templates";
import newborn from "@templates/photo-samples/newborn/wide.jpg";
import pregnancy from "@templates/photo-samples/pregnancy/wide.jpg";
import preShoot from "@templates/photo-samples/wedding-pre-shoot/wide.jpg";
import wedding from "@templates/photo-samples/wedding/wide.jpg";

const paper = "w-full max-w-[21rem] rounded-3xl bg-paper p-5 text-ink shadow-[0_24px_50px_-28px_rgb(43_24_110/0.6)] md:p-7";
const Person = ({ name, side, note, tone }: { name: string; side: string; note: string; tone: string }) => (
  <li className="flex items-center gap-3 py-2.5">
    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mist font-semibold text-violet">{name.replace(/^(Mr|Mrs|Dr)\. /, "")[0]}</span>
    <span className="min-w-0 flex-1 leading-tight"><strong className="block truncate font-semibold">{name}</strong><span className="text-sm text-ink-soft">{side}</span></span>
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${tone}`}>{note}</span>
  </li>
);

function GuestList() {
  return (
    <div className={paper}>
      <p className="font-display text-2xl">Guest list</p>
      <ul className="mt-2 divide-y divide-line">
        <Person name="Aunty Malini" side="Bride's side, 4 seats" note="Coming" tone="bg-violet text-ivory" />
        <Person name="Mr. Perera" side="Groom's side, 2 seats" note="Opened" tone="bg-[#fff0d6] text-[#6b4300]" />
        <Person name="Dilshan" side="Friends, 1 seat" note="Sent" tone="bg-line/60" />
        <Person name="Kamala" side="Bride's side, 3 seats" note="Coming" tone="bg-violet text-ivory" />
      </ul>
    </div>
  );
}

function Replies() {
  return (
    <div className={paper}>
      <p className="font-display text-2xl">Will you join us?</p>
      <ul className="mt-4 grid gap-2.5">
        {["Yes, I'll be there", "Maybe", "Sorry, I can't"].map((answer, i) => (
          <li key={answer} className={`flex min-h-12 items-center gap-3 rounded-xl px-4 ${i ? "bg-mist" : "bg-violet text-ivory"}`}><span className={`size-4 rounded-full border-2 border-current ${i ? "" : "bg-ivory"}`} />{answer}</li>
        ))}
      </ul>
      <p className="mt-4 ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-indigo-light px-4 py-3">We can&apos;t wait to see you both!</p>
    </div>
  );
}

const HALL = hallPlan("wedding", "dance", 11, 10)!;
function Tables() {
  return <div className="w-full max-w-[29rem] rounded-3xl bg-paper p-4 shadow-[0_24px_50px_-28px_rgb(43_24_110/0.6)] md:p-6"><HallPicture tables={HALL.tables} areas={HALL.areas} small label="A hall with a poruwa, tables and a dance floor" className="w-full" /></div>;
}

function Planner() {
  return (
    <div className={paper}>
      <p className="font-display text-2xl">To do</p>
      <ul className="mt-3 grid gap-3">
        {[["Book the hall", true], ["Choose the poruwa", true], ["Taste the cake", false], ["Confirm the band", false]].map(([task, done]) => (
          <li key={String(task)} className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="11" fill={done ? "#4b2382" : "none"} stroke="#4b2382" strokeWidth="1.6" />{done && <path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="#fffdfa" strokeWidth="2.2" />}</svg>
            <span className={done ? "text-ink-soft line-through" : ""}>{task}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex justify-between"><span>Budget used</span><span className="font-semibold">60%</span></p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-mist"><div className="h-full w-3/5 rounded-full bg-indigo" /></div>
    </div>
  );
}

/* What lies around each picture. */
const Row = ({ name, note }: { name: string; note: string }) => <span className="flex items-center gap-[0.6em]"><span className="grid size-[2.2em] shrink-0 place-items-center rounded-full bg-violet text-ivory"><svg viewBox="0 0 24 24" className="w-[1.2em]" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M5 13l5 5L19 7" /></svg></span><span><strong className="block font-semibold">{name}</strong><span className="text-ink-soft">{note}</span></span></span>;
const AroundGuests = () => <>
  <Thing at={[15, 17]} phone={[16, 8]} w={13} turn={-9} wait={0.2}><Letter to="Aunty Malini" /></Thing>
  <Thing at={[84, 15]} phone={[86, 10]} w={12.5} turn={8} wait={0.3}><Letter to="Mr. Perera" tone="#ffe9e1" /></Thing>
  <Thing at={[13, 82]} phone={[14, 92]} w={12.5} turn={7} wait={0.4}><Letter to="Dilshan" tone="#e6e3ff" /></Thing>
  <Thing at={[83, 86]} phone={[74, 92]} w={13} turn={-6} wait={0.5}><Letter to="Kamala" /></Thing>
  <Thing at={[89, 50]} w={12.5} turn={3} wait={0.8}><Note className="rounded-br-none! bg-[#dff7e3]!">Dear Aunty Malini, please open your invitation <span className="text-indigo underline">celebrate…</span></Note></Thing>
  <Thing at={[9, 48]} w={2.2} turn={-24} wait={0.6}><Pen /></Thing>
  <Thing at={[50, 6]} phone={[52, 5]} w={5} turn={12} wait={0.6}><Araliya /></Thing><Thing at={[57, 9]} w={3.6} turn={60} wait={0.7}><Araliya petal="#ffe9e4" /></Thing>
  <Thing at={[48, 96]} w={9} turn={-84} wait={0.5}><Sprig /></Thing>
</>;
const AroundReplies = () => <>
  <Thing at={[17, 20]} phone={[22, 10]} w={12.5} turn={-6} wait={0.3}><Note><Row name="Kamala" note="3 people are coming" /></Note></Thing>
  <Thing at={[84, 28]} phone={[80, 7]} w={12} turn={5} wait={0.6}><Note><Row name="Dilshan" note="1 person is coming" /></Note></Thing>
  <Thing at={[84, 76]} phone={[76, 93]} w={12.5} turn={-5} wait={0.9}><Note><Row name="Aunty Malini" note="4 people are coming" /></Note></Thing>
  <Thing at={[14, 74]} phone={[18, 91]} w={11} turn={6} wait={0.7}><Note className="text-center"><svg viewBox="0 0 100 100" className="mx-auto w-[7em]" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="#e2e0ef" strokeWidth="14" /><circle cx="50" cy="50" r="38" fill="none" stroke="#4b2382" strokeWidth="14" pathLength="100" strokeDasharray="72 100" transform="rotate(-90 50 50)" strokeLinecap="round" /></svg><span className="mt-[0.4em] block font-semibold">Most have replied</span></Note></Thing>
  <Thing at={[38, 9]} phone={[50, 15]} w={5} turn={-12} wait={0.5}><Heart /></Thing><Thing at={[92, 52]} w={4} turn={16} wait={0.8}><Heart colour="#ffc6b8" /></Thing><Thing at={[7, 46]} w={3.6} turn={-20} wait={0.9}><Heart colour="#cfd3ff" /></Thing>
  <Thing at={[62, 8]} w={6} turn={6} wait={0.7}><Balloon /></Thing><Thing at={[69, 13]} w={5} turn={12} wait={0.8}><Balloon colour="#ffd58a" /></Thing>
  <Thing at={[47, 95]} w={5} turn={20} wait={0.6}><Araliya /></Thing><Thing at={[56, 94]} w={6} turn={-8} wait={0.7}><Rings /></Thing>
</>;
const Seat = ({ name }: { name: string }) => <div className="rounded-[0.4em] bg-white px-[1em] py-[0.8em] text-center font-display text-[1.25em] text-violet-deep shadow-[0_0.6em_1em_-0.4em_rgb(20_12_40/0.45)]"><span className="mx-auto mb-[0.3em] block h-[0.15em] w-[2em] bg-[#e6bd68]" />{name}</div>;
const AroundTables = () => <>
  <Thing at={[12, 15]} phone={[18, 8]} w={10.5} turn={-8} wait={0.3}><Seat name="Mr. Perera" /></Thing><Thing at={[88, 17]} phone={[82, 8]} w={10.5} turn={7} wait={0.4}><Seat name="Kamala" /></Thing><Thing at={[88, 84]} phone={[72, 93]} w={11.5} turn={-6} wait={0.5}><Seat name="Aunty Malini" /></Thing>
  <Thing at={[10, 84]} phone={[18, 92]} w={9.5} turn={9} wait={0.6}><Tea /></Thing>
  <Thing at={[91, 50]} w={5} turn={12} wait={0.6}><Araliya /></Thing><Thing at={[94, 57]} w={3.6} turn={50} wait={0.7}><Araliya petal="#ffe9e4" /></Thing>
  <Thing at={[7, 48]} w={7} turn={-60} wait={0.5}><Betel /></Thing><Thing at={[50, 4]} w={14} turn={0} wait={0.5}><Jasmine /></Thing><Thing at={[52, 97]} w={9} turn={86} wait={0.6}><Sprig /></Thing>
</>;
const AroundPlanner = () => <>
  <Thing at={[14, 20]} phone={[16, 11]} w={10.5} turn={-7} wait={0.3}><Note className="p-0! text-center"><span className="block rounded-t-[1em] bg-[#e0604c] py-[0.4em] font-semibold text-white">March</span><span className="block py-[0.1em] font-display text-[4em] leading-tight">10</span><span className="block pb-[0.8em] text-ink-soft">The wedding</span></Note></Thing>
  <Thing at={[85, 23]} phone={[84, 11]} w={11} turn={5} wait={0.4}><Cake /></Thing>
  <Thing at={[86, 76]} phone={[78, 93]} w={13} turn={-5} wait={0.6}><Note><strong className="block font-semibold">Vendors</strong>{["Photographer", "Flowers", "Band"].map((name, i) => <span key={name} className="mt-[0.5em] flex justify-between border-t border-line pt-[0.4em]">{name}<span className={i < 2 ? "text-[#2f6148]" : "text-[#8a4b00]"}>{i < 2 ? "Paid" : "To pay"}</span></span>)}</Note></Thing>
  <Thing at={[12, 82]} phone={[17, 92]} w={10} turn={10} wait={0.5}><Tea /></Thing>
  <Thing at={[8, 51]} w={2.2} turn={18} wait={0.6}><Pen /></Thing><Thing at={[92, 49]} w={6} turn={-12} wait={0.7}><Rings /></Thing>
  <Thing at={[50, 6]} w={9} turn={82} wait={0.5}><Sprig /></Thing><Thing at={[43, 95]} w={4.6} turn={20} wait={0.7}><Araliya /></Thing><Thing at={[52, 96]} w={7} turn={100} wait={0.6}><Betel dark /></Thing>
</>;
const PhotoTable = () => <>
  <Thing at={[50, 50]} phone={[50, 48]} w={17} turn={-2} z={5}><Print scene="arch" note="Under the arch" /></Thing>
  <Thing at={[20, 25]} phone={[17, 20]} w={13} turn={-9} wait={0.25} z={2}><Print scene="lamp" note="The oil lamp" /></Thing><Thing at={[79, 23]} phone={[84, 21]} w={13} turn={8} wait={0.35} z={2}><Print scene="bouquet" note="Flowers" /></Thing>
  <Thing at={[19, 72]} phone={[15, 78]} w={13} turn={7} wait={0.45} z={2}><Print scene="rings" note="Rings" /></Thing><Thing at={[81, 72]} phone={[85, 78]} w={13} turn={-7} wait={0.55} z={2}><Print scene="sunset" note="At sunset" /></Thing>
  <Thing at={[50, 9]} phone={[50, 9]} w={11} turn={4} wait={0.65}><Print scene="bridge" /></Thing><Thing at={[49, 91]} phone={[50, 93]} w={12} turn={-7} wait={0.75} z={6}><Camera /></Thing>
  <Thing at={[34, 9]} w={4} turn={-14} wait={0.9}><Heart /></Thing><Thing at={[93, 48]} w={5} turn={12} wait={0.9}><Heart colour="#ffc6b8" /></Thing><Thing at={[5, 49]} w={5} turn={30} wait={0.8}><Araliya /></Thing><Thing at={[69, 93]} w={4.4} turn={60} wait={0.9}><Araliya petal="#ffe9e4" /></Thing>
</>;

/** The photo websites on computer screens, with prints and a camera around them. */
function AlbumTable({ screens, onOpen }: { screens: Screen[]; onOpen: (id: string) => void }) {
  const places = [{ at: [36, 30], phone: [40, 20], turn: -3, w: 26 }, { at: [70, 50], phone: [62, 41], turn: 3, w: 24 }, { at: [30, 66], phone: [38, 61], turn: 2, w: 24 }, { at: [68, 84], phone: [60, 81], turn: -3, w: 23 }] satisfies { at: [number, number]; phone: [number, number]; turn: number; w: number }[];
  return (
    <Scene>
      <Thing at={[84, 16]} phone={[88, 7]} w={11} turn={9} wait={0.7}><Print scene="arch" note="Our day" /></Thing><Thing at={[8, 47]} w={10} turn={-10} wait={0.8}><Print scene="moon" note="Hello, baby" /></Thing><Thing at={[95, 73]} w={9.5} turn={10} wait={0.9}><Print scene="sunset" /></Thing>
      <Thing at={[14, 91]} phone={[14, 94]} w={12} turn={-8} wait={0.9} z={4}><Camera /></Thing><Thing at={[40, 94]} w={9} turn={6} wait={1}><BabyShoes /></Thing>
      <Thing at={[9, 10]} phone={[7, 5]} w={9} turn={128} wait={0.6}><Sprig /></Thing><Thing at={[62, 9]} w={5} turn={20} wait={1}><Araliya /></Thing><Thing at={[92, 36]} w={4} turn={-14} wait={1.1}><Heart /></Thing>
      {screens.map((screen, i) => (
        <Thing key={screen.id} {...places[i]} wait={0.1 + i * 0.15} z={3}>
          <button type="button" onClick={() => onOpen(screen.id)} aria-label={`Look inside ${screen.name}`} className="group relative block w-full overflow-hidden rounded-[0.9em]! bg-white text-left shadow-[0_1.2em_2em_-0.8em_rgb(28_21_56/0.6)] transition-transform duration-300 hover:scale-105 focus-visible:scale-105">
            <span className="flex h-[1.7em] items-center gap-[0.4em] px-[0.8em]">{["#ff8f80", "#ffd073", "#8fd3a0"].map((dot) => <span key={dot} className="size-[0.6em] rounded-full" style={{ background: dot }} />)}</span>
            <Image src={screen.picture} alt="" width={1280} height={800} sizes="(min-width: 1024px) 30vw, 80vw" className="aspect-8/5 w-full rounded-none! object-cover object-top" />
            <span className="absolute inset-0 grid place-items-center bg-violet-deep/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><span className="grid justify-items-center gap-2"><span className="font-display text-2xl">{screen.name}</span><span className="rounded-full bg-white px-4 py-2 text-base font-semibold text-violet">Open preview</span></span></span>
          </button>
        </Thing>
      ))}
    </Scene>
  );
}

/** Designs as they look on a computer, in three columns that move slowly. Each one opens a preview. */
function Wall({ screens, onOpen }: { screens: Screen[]; onOpen: (id: string) => void }) {
  const [moving, setMoving] = useState(true);
  // With only a few screens, every column has all of them in another order, and only the middle one is read aloud.
  const few = screens.length < 9;
  const columns = [1, 0, 2].map((column) => (few ? [...screens.slice(column), ...screens.slice(0, column)] : screens.filter((_, i) => i % 3 === column)));
  return (
    <div className="wall group/wall absolute inset-0 overflow-hidden" data-moving={moving}>
      <div className="absolute inset-y-0 left-1/2 grid w-[250%] -translate-x-1/2 grid-cols-3 gap-4 sm:w-[180%] md:gap-6 lg:w-[165%]">
        {columns.map((column, c) => (
          <div key={c} className={`wall-column flex flex-col ${c === 1 ? "wall-down" : "-mt-24 md:-mt-32"}`}>
            {/* The second half is a copy, so the column can move without an end. */}
            {[0, 1].map((half) => column.map((screen) => {
              const copy = half === 1 || (few && c !== 1);
              return (
              <button
                key={`${half}-${screen.id}`} type="button" onClick={() => onOpen(screen.id)} aria-label={`Look inside ${screen.name}`} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}
                className="group relative mb-4 block shrink-0 overflow-hidden rounded-xl shadow-[0_16px_30px_-12px_rgb(28_21_56/0.45)] transition-transform duration-300 hover:scale-[1.03] focus-visible:scale-[1.03] md:mb-6"
              >
                <Image src={screen.picture} alt="" width={1280} height={800} sizes="(min-width: 1024px) 32vw, 80vw" className="aspect-8/5 w-full rounded-none! object-cover object-top" />
                <span className="absolute inset-0 grid place-items-center bg-violet-deep/55 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><span className="grid justify-items-center gap-3"><span className="font-display text-3xl">{screen.name}</span><span className="rounded-full bg-white px-5 py-2.5 font-semibold text-violet">Open preview</span></span></span>
              </button>
              );
            }))}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Stop the moving designs" : "Move the designs"} className="absolute right-4 bottom-4 grid size-11 place-items-center rounded-full bg-white text-violet shadow-lg motion-reduce:hidden">{moving ? <PauseIcon /> : <PlayMark />}</button>
    </div>
  );
}

type Screen = { id: string; name: string; picture: string | StaticImageData };
const DESIGNS: Screen[] = mix(templates).flatMap(({ id, name, wide }) => (wide ? [{ id, name, picture: wide }] : []));
const ALBUMS: Screen[] = [["wedding", wedding], ["newborn", newborn], ["wedding-pre-shoot", preShoot], ["pregnancy", pregnancy]].map(([slug, picture]) => ({ id: slug as string, name: ALBUM_SAMPLES.find((sample) => sample.slug === slug)!.name, picture: picture as StaticImageData }));

/** One of each kind of event in turn, so the wall does not show all weddings first. */
function mix(all: readonly TemplateEntry[]) {
  const kinds = TEMPLATE_CATEGORIES.map((category) => all.filter((template) => template.category === category));
  return Array.from({ length: Math.max(...kinds.map((kind) => kind.length)) }, (_, i) => kinds.flatMap((kind) => kind[i] ?? [])).flat();
}

type Feature = { name: string; text: string; ground: string; link: [label: string, href: string]; picture?: () => ReactNode; around?: () => ReactNode; wall?: "cards" | "designs" | "albums" };
const START: Feature["link"] = ["Start free", "/sign-up"];
const FEATURES: Feature[] = [
  { name: "Invitation", text: "It opens from an envelope with your guest's name on it. Choose a card to look inside.", ground: "bg-[#4a2c1a]", link: ["See all designs", "/designs"], wall: "cards" },
  { name: "Event website", text: "Your programme, map and countdown on a website that works on phones and computers.", ground: "bg-[#dcdcf5]", link: ["See all designs", "/designs"], wall: "designs" },
  { name: "Photo website", text: "Your wedding, newborn or pregnancy photos on a website of their own.", ground: "bg-[#fde0d6]", link: ["See the photo websites", "/albums"], wall: "albums" },
  { name: "Guest list", text: "Add or import your guests, and send each one a personal link on WhatsApp.", ground: "bg-[#e4f0ff]", link: START, picture: GuestList, around: AroundGuests },
  { name: "Replies", text: "Guests answer in one tap, without making an account. You see who is coming.", ground: "bg-[#5457e0]", link: START, picture: Replies, around: AroundReplies },
  { name: "Table seating", text: "Start with a ready hall, then drag tables and guests. See which seats are still free.", ground: "bg-[#ffeccd]", link: START, picture: Tables, around: AroundTables },
  { name: "Planner", text: "Keep your wedding checklist, budget and vendors in one place.", ground: "bg-[#dff1e6]", link: START, picture: Planner, around: AroundPlanner },
  { name: "Guest photos", text: "With the guest gallery, everyone's pictures of the day come together.", ground: "bg-[#1f1147]", link: START, around: PhotoTable },
];

/** Large names on the left, and the chosen one fills the right side of the screen. On phones it opens under its name. */
export function Features() {
  const [chosen, setChosen] = useState(0);
  const [open, setOpen] = useState<{ wall: "designs" | "albums"; id: string } | null>(null);
  const choose = (i: number, button: HTMLElement) => {
    setChosen(i);
    // On phones a longer picture above has just closed, so the name may have moved off the top.
    requestAnimationFrame(() => { if (button.getBoundingClientRect().top < 72) button.scrollIntoView({ block: "start" }); });
  };
  return (
    <>
      <ul className="relative px-5 py-10 md:px-10 lg:flex lg:min-h-[max(42rem,calc(100svh-7.75rem))] lg:flex-col lg:justify-center lg:py-12 lg:pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">
        {FEATURES.map(({ name, text, ground, link, picture: Picture, around: Around, wall }, i) => {
          const shown = i === chosen;
          return (
            <li key={name} className="lg:w-[calc(43vw-max(2.5rem,calc((100vw-72rem)/2+2.5rem))-3rem)]">
              <h3>
                <button type="button" aria-expanded={shown} onClick={(event) => choose(i, event.currentTarget)} className="flex min-h-14 w-full scroll-mt-20 items-center gap-4 py-1.5 text-left text-3xl transition-colors hover:text-violet md:text-[2.5rem] lg:py-2">
                  {name}
                  <svg viewBox="0 0 24 24" className={`ml-auto size-7 shrink-0 transition-transform lg:ml-0 ${shown ? "rotate-90 lg:rotate-0" : "lg:hidden"}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
                </button>
              </h3>
              {shown && (
                <div className="pb-6 lg:pb-4">
                  <p className="max-w-[36ch] text-lg text-ink-soft">{text}</p>
                  <Link href={link[1]} className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-violet underline decoration-indigo underline-offset-6 hover:decoration-2">{link[0]}</Link>
                  <div className={`feature-picture relative mt-4 h-[34rem] overflow-hidden rounded-[2rem] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:h-auto lg:w-[57vw] lg:rounded-none ${ground}`}>
                    {wall === "cards" && <EnvelopeScene templates={templates} onOpen={(id) => setOpen({ wall: "designs", id })} />}
                    {wall === "designs" && <Wall screens={DESIGNS} onOpen={(id) => setOpen({ wall, id })} />}
                    {wall === "albums" && <AlbumTable screens={ALBUMS} onOpen={(id) => setOpen({ wall, id })} />}
                    {Around && <Scene>
                      <div aria-hidden="true"><Around /></div>
                      {Picture && <Link href={link[1]} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10 grid place-items-center px-5 text-base"><Picture /></Link>}
                    </Scene>}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <PhonePreview start="computer" template={open?.wall === "designs" ? templates.find((template) => template.id === open.id) ?? null : null} onClose={() => setOpen(null)} />
      {open?.wall === "albums" && <AlbumPreview start="computer" sample={ALBUM_SAMPLES.find((sample) => sample.slug === open.id) ?? null} onClose={() => setOpen(null)} />}
    </>
  );
}
