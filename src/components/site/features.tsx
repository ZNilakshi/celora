"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlbumPreview } from "@/components/albums/album-gallery";
import { SAMPLE_PHOTOS } from "@/components/albums/sample-photos";
import macarons from "@/components/albums/samples/macarons.jpg";
import table from "@/components/albums/samples/table.jpg";
import { PhonePreview } from "@/components/site/phone-preview";
import { HallPicture } from "@/components/seating/hall-picture";
import { PauseIcon, PlayMark } from "@/components/ui/icons";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { Rail, RAIL_CARD } from "@/components/ui/rail";
import { templates } from "@/generated/templates";
import { hallPlan } from "@/lib/halls";
import { ALBUM_SAMPLES } from "@/lib/albums";
import { TEMPLATE_CATEGORIES, type TemplateEntry } from "@/lib/templates";
import { Bubble, Cutout, Fly, Icon, Scene } from "./scene";
import night from "./couple/night.jpg";
import spin from "./couple/spin.jpg";
import together from "./couple/together-cut.webp";
import withYou from "./couple/with-you.jpg";
import cream from "./flowers/cream.webp";
import pink from "./flowers/pink.webp";
import red from "./flowers/red.webp";

const paper = "w-full max-w-[21rem] rounded-3xl bg-paper p-5 text-ink shadow-[0_24px_50px_-28px_rgb(70_12_24/0.6)] md:p-7";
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
        <Person name="Aunty Malini" side="Bride's side" note="Coming" tone="bg-violet text-ivory" />
        <Person name="Mr. Perera" side="Groom's side" note="Opened" tone="bg-[#fff0d6] text-[#6b4300]" />
        <Person name="Dilshan" side="Friends" note="Sent" tone="bg-line/60" />
        <Person name="Kamala" side="Bride's side" note="Coming" tone="bg-violet text-ivory" />
      </ul>
    </div>
  );
}

const HALL = hallPlan("wedding", "dance", 11, 10)!;
function Tables() {
  return <div className="w-full max-w-[29rem] rounded-3xl bg-paper p-4 shadow-[0_24px_50px_-28px_rgb(70_12_24/0.6)] md:p-6"><HallPicture tables={HALL.tables} areas={HALL.areas} small label="A hall with a poruwa, tables and a dance floor" className="w-full" /></div>;
}

function Planner() {
  return (
    <div className={paper}>
      <p className="font-display text-2xl">To do</p>
      <ul className="mt-3 grid gap-3">
        {[["Book the hall", true], ["Choose the poruwa", true], ["Taste the cake", false], ["Confirm the band", false]].map(([task, done]) => (
          <li key={String(task)} className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="11" fill={done ? "#7a0f1f" : "none"} stroke="#7a0f1f" strokeWidth="1.6" />{done && <path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="#fbf5ea" strokeWidth="2.2" />}</svg>
            <span className={done ? "text-ink-soft line-through" : ""}>{task}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex justify-between"><span>Budget used</span><span className="font-semibold">60%</span></p>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-mist"><div className="h-full w-3/5 rounded-full bg-indigo" /></div>
    </div>
  );
}

/** A flat colour behind a scene, as on a poster. */
const Block = ({ className }: { className: string }) => <div className={`absolute ${className}`} />;

/** Three invitations as guests see them. Each one opens a preview. */
function Phones({ onOpen }: Open) {
  return (
    <Scene>
      <Block className="inset-0 bg-(--blush)" /><Block className="top-0 right-0 h-[62%] w-[46%] bg-violet" /><Block className="bottom-0 left-0 h-[38%] w-[30%] bg-(--rose)" />
      <Cutout photo={red} className="top-[46%] -right-[4%] z-[4] w-[min(42cqw,44cqh)]" />
      {([["nil-manel", 23, 55, 31, [-14, 4], 0.25, 3], ["araliya", 77, 55, 31, [14, 4], 0.35, 3], ["poruwa-gold", 50, 51, 40, [0, 24], 0, -2]] as [string, number, number, number, [number, number], number, number][]).map(([slug, x, y, size, from, wait, deep], i) => {
        const template = templates.find((one) => one.slug === slug && one.category === "wedding");
        return template && (
          <Fly key={slug} x={x} y={y} size={size} from={from} wait={wait} deep={deep} z={i === 2 ? 3 : 2}>
            <button type="button" onClick={() => onOpen({ wall: "designs", id: template.id })} aria-label={`Look inside ${template.name}`} className="block w-full text-base transition-transform duration-300 hover:scale-105">
              <PhoneFrame><Image src={template.thumbnail} alt="" width={720} height={1520} sizes="(min-width: 1024px) 22vw, 40vw" draggable={false} className="aspect-9/19 w-full rounded-none! object-cover object-top" /></PhoneFrame>
            </button>
          </Fly>
        );
      })}
    </Scene>
  );
}

const ARCH = "rounded-[50%_50%_1.5rem_1.5rem/44%_44%_1.5rem_1.5rem]", OVAL = "rounded-full";
const framed = "relative overflow-hidden border-3 border-white shadow-[0_24px_40px_-18px_rgb(61_8_16/0.6)] lg:border-5";
type Way = [number, number];
/** x, y, size, shape with its height, where it comes from, how deep. */
type Spot = [x: number, y: number, size: number, shape: string, from: Way, deep: number];

const ALBUM_SPOTS: Spot[] = [[30, 33, 47, `${ARCH} aspect-4/5`, [-16, -4], 3], [75, 24, 35, `${OVAL} aspect-5/6`, [16, -6], -3], [39, 82, 31, `${OVAL} aspect-square`, [-10, 16], -4], [74, 72, 40, `${ARCH} aspect-4/5`, [14, 14], 4]];
function Albums({ onOpen }: Open) {
  return (
    <Scene>
      <Block className="inset-0 bg-(--rose)" /><Block className="top-[14%] left-[10%] h-[86%] w-[34%] bg-(--blush)" /><Block className="top-0 right-0 h-[56%] w-[32%] bg-violet" />
      {ALBUM_SAMPLES.map(({ slug, name }, i) => {
        const [x, y, size, shape, from, deep] = ALBUM_SPOTS[i];
        return (
          <Fly key={slug} x={x} y={y} size={size} from={from} deep={deep} wait={i * 0.12} z={2}>
            <button type="button" onClick={() => onOpen({ wall: "albums", id: slug })} aria-label={`Look inside ${name}`} className="relative block w-full text-base transition-transform duration-300 hover:scale-[1.03]">
              <span className={`${framed} block ${shape}`}><Image src={SAMPLE_PHOTOS[slug][0]} alt="" fill sizes="(min-width: 1024px) 27vw, 40vw" draggable={false} className="rounded-none! object-cover" /></span>
              <span className="absolute bottom-[6%] left-1/2 w-max max-w-[92%] -translate-x-1/2 rounded-2xl bg-white px-2.5 py-1 text-center text-xs leading-tight font-semibold text-violet shadow-md lg:px-4 lg:py-2 lg:text-base">{name}</span>
            </button>
          </Fly>
        );
      })}
    </Scene>
  );
}

const SHARED: [StaticImageData, Spot][] = [[spin, [30, 34, 42, `${ARCH} aspect-4/5`, [-16, -4], 3]], [table, [75, 20, 30, `${OVAL} aspect-square`, [16, -6], -3]], [withYou, [78, 56, 30, `${ARCH} aspect-5/6`, [18, 4], 4]], [night, [46, 79, 29, `${OVAL} aspect-5/6`, [-8, 16], -4]], [macarons, [76, 87, 20, `${OVAL} aspect-square`, [12, 14], -2]]];
function GuestPhotos() {
  return (
    <Scene>
      <Block className="inset-0 bg-violet-deep" /><Block className="bottom-0 left-0 h-[46%] w-[52%] bg-(--rose)" /><Block className="top-0 right-0 h-[64%] w-[38%] bg-violet" />
      {SHARED.map(([photo, [x, y, size, shape, from, deep]], i) => <Fly key={photo.src} x={x} y={y} size={size} from={from} deep={deep} wait={i * 0.1} z={2}><div className={`${framed} ${shape}`}><Image src={photo} alt="" fill sizes="(min-width: 1024px) 27vw, 40vw" draggable={false} className="rounded-none! object-cover" /></div></Fly>)}
    </Scene>
  );
}

/* Signs that fly around the parts of the app */
const LETTER = "M3 6h18v12H3zM3 6.500l9 7 9-7", HEART = "M12 20C2 12.500 5 5 9 5c1.600 0 2.600 1 3 2 .400-1 1.400-2 3-2 4 0 7 7.500-3 15z", CHAIR = "M7 3v10h10V3M7 13l-1 8M17 13l1 8M7 8h10", PEOPLE = "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19c0-7 11-7 11 0M16 11a2.500 2.500 0 1 0-1-4.800M17 13.500c2.500.300 4 2.300 4 5.500", CAMERA = "M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", CAKE = "M4 20h16M5.500 20v-6h13v6M8 14v-4h8v4M12 10V6.500M12 4.500v.100";
const Big = ({ number, children }: { number: string; children: ReactNode }) => <><strong className="block font-display text-[3.6em] font-light">{number}</strong><span className="mt-[0.3em] block text-[1.45em] font-medium">{children}</span></>;
/** Part of a whole, in hundredths. */
const Ring = ({ part, children }: { part: number; children: ReactNode }) => <div className="relative grid size-[7.400em] place-items-center"><svg viewBox="0 0 100 100" className="absolute inset-0" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="9" /><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="9" pathLength="100" strokeDasharray={`${part} 100`} strokeLinecap="round" transform="rotate(-90 50 50)" /></svg><div>{children}</div></div>;
/** A part of the app that rises from below, at a size that fits any screen. */
const Rise = ({ y = 64, size = 66, children }: { y?: number; size?: number; children: ReactNode }) => <Fly x={50} y={y} size={size} from={[0, 26]} z={3} deep={-2}><div className="grid justify-items-center text-base [zoom:var(--fit)]">{children}</div></Fly>;

const GuestScene = () => (
  <Scene>
    <Block className="inset-0 bg-violet" /><Block className="bottom-0 left-0 h-[58%] w-[44%] bg-(--rose)" />
    <Cutout photo={cream} className="-right-[6%] -bottom-[4%] w-[min(58cqw,56cqh)]" flip />
    <Fly x={18} y={16} size={23} from={[-12, -8]} deep={4} wait={0.15}><Bubble><Big number="120">Guests</Big></Bubble></Fly>
    <Fly x={48} y={13} size={16} from={[0, -12]} deep={-3} wait={0.25}><Bubble tone="blush"><Icon d={LETTER} /></Bubble></Fly>
    <Fly x={78} y={17} size={25} from={[12, -8]} deep={3} wait={0.35}><Bubble tone="sage"><Ring part={62}><strong className="block text-[1.8em] leading-tight">62%</strong><span className="text-[1.25em]">opened</span></Ring></Bubble></Fly>
    <Fly x={9} y={46} size={14} from={[-14, 0]} deep={-4} wait={0.4}><Bubble tone="plum"><strong className="font-display text-[4em] font-light">+1</strong></Bubble></Fly>
    <Rise><GuestList /></Rise>
  </Scene>
);
const ReplyScene = () => (
  <Scene>
    <Block className="inset-0 bg-(--blush)" /><Block className="bottom-0 left-[8%] h-[72%] w-[50%] bg-(--rose)" />
    <Cutout photo={together} className="top-[27%] left-[9%] w-[min(50cqw,54cqh)]" still />
    <Fly x={20} y={17} size={23} from={[-12, -8]} deep={4} wait={0.1}><Bubble><Big number="86">Coming</Big></Bubble></Fly>
    <Fly x={51} y={12} size={19} from={[0, -12]} deep={-3} wait={0.2}><Bubble tone="blush"><Big number="9">Maybe</Big></Bubble></Fly>
    <Fly x={80} y={18} size={26} from={[12, -8]} deep={3} wait={0.3}><Bubble tone="sage"><Ring part={72}><strong className="block text-[1.8em] leading-tight">72%</strong><span className="text-[1.25em]">replied</span></Ring></Bubble></Fly>
    <Fly x={8} y={46} size={13} from={[-14, 0]} deep={-4} wait={0.35}><Bubble tone="plum"><Icon d={HEART} /></Bubble></Fly>
    <Fly x={77} y={46} size={38} from={[-16, 4]} deep={2} wait={0.45} z={2}><p className="flex items-center gap-[0.600em] rounded-full bg-violet px-[1em] py-[0.700em] text-[0.820em] font-semibold whitespace-nowrap text-ivory shadow-xl"><span className="size-[1em] shrink-0 rounded-full border-[0.250em] border-ivory bg-violet" />Yes, I&apos;ll be there</p></Fly>
    <Fly x={78} y={64} size={40} from={[16, 4]} deep={-2} wait={0.6} z={2}><p className="rounded-[1.400em] rounded-br-[0.300em] bg-[#fffaf0] px-[1em] py-[0.700em] text-[0.740em] leading-snug font-medium text-ink shadow-xl">We can&apos;t wait to see you both!</p></Fly>
  </Scene>
);
const TableScene = () => (
  <Scene photo={table} at="50% 30%" veil="bg-[#3d0810]/25 backdrop-blur-[3px]">
    <Fly x={17} y={15} size={22} from={[-12, -8]} deep={4} wait={0.15}><Bubble tone="blush"><Big number="11">Tables</Big></Bubble></Fly>
    <Fly x={47} y={11} size={15} from={[0, -12]} deep={-3} wait={0.25}><Bubble><Icon d={CHAIR} /></Bubble></Fly>
    <Fly x={80} y={16} size={24} from={[12, -8]} deep={3} wait={0.35}><Bubble tone="sage"><Big number="24">Free seats</Big></Bubble></Fly>
    <Rise y={66} size={64}><Tables /></Rise>
  </Scene>
);
const PlannerScene = () => (
  <Scene>
    <Block className="inset-0 bg-(--blush)" /><Block className="top-[24%] right-0 h-[76%] w-[52%] bg-(--rose)" />
    <Cutout photo={pink} className="top-[30%] -left-[6%] w-[min(44cqw,46cqh)]" />
    <Fly x={18} y={17} size={24} from={[-12, -8]} deep={4} wait={0.15}><Bubble tone="plum"><Big number="42">Days to go</Big></Bubble></Fly>
    <Fly x={50} y={13} size={17} from={[0, -12]} deep={-3} wait={0.25}><Bubble><Icon d={CAKE} /></Bubble></Fly>
    <Fly x={80} y={17} size={24} from={[12, -8]} deep={3} wait={0.35}><Bubble tone="blush"><Ring part={60}><strong className="block text-[1.8em] leading-tight">60%</strong><span className="text-[1.25em]">budget</span></Ring></Bubble></Fly>
    <Fly x={9} y={48} size={14} from={[-14, 0]} deep={-4} wait={0.4}><Bubble tone="sage"><Icon d={CAMERA} /></Bubble></Fly>
    <Fly x={92} y={46} size={13} from={[14, 0]} deep={-4} wait={0.45}><Bubble><Icon d={PEOPLE} /></Bubble></Fly>
    <Rise><Planner /></Rise>
  </Scene>
);

/** Designs as they look on a computer, in three columns that move slowly. Each one opens a preview. */
function Wall({ screens, onOpen }: { screens: Screen[] } & Open) {
  const [moving, setMoving] = useState(true);
  // With only a few screens, every column has all of them in another order, and only the middle one is read aloud.
  const few = screens.length < 9;
  const columns = [1, 0, 2].map((column) => (few ? [...screens.slice(column), ...screens.slice(0, column)] : screens.filter((_, i) => i % 3 === column)));
  return (
    <div className="wall group/wall absolute inset-0 overflow-hidden bg-[#dfa9a2]" data-moving={moving}>
      <div className="absolute inset-y-0 left-1/2 grid w-[250%] -translate-x-1/2 grid-cols-3 gap-4 sm:w-[180%] md:gap-6 lg:w-[165%]">
        {columns.map((column, c) => (
          <div key={c} className={`wall-column flex flex-col ${c === 1 ? "wall-down" : "-mt-24 md:-mt-32"}`}>
            {/* The second half is a copy, so the column can move without an end. */}
            {[0, 1].map((half) => column.map((screen) => {
              const copy = half === 1 || (few && c !== 1);
              return (
              <button
                key={`${half}-${screen.id}`} type="button" onClick={() => onOpen({ wall: "designs", id: screen.id })} aria-label={`Look inside ${screen.name}`} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}
                className="group relative mb-4 block shrink-0 overflow-hidden rounded-xl shadow-[0_16px_30px_-12px_rgb(61_8_16/0.45)] transition-transform duration-300 hover:scale-[1.03] focus-visible:scale-[1.03] md:mb-6"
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

type Target = { wall: "designs" | "albums"; id: string };
type Open = { onOpen: (target: Target) => void };
type Screen = { id: string; name: string; picture: string };
const DESIGNS: Screen[] = mix(templates).flatMap(({ id, name, wide }) => (wide ? [{ id, name, picture: wide }] : []));

/** One of each kind of event in turn, so the wall does not show all weddings first. */
function mix(all: readonly TemplateEntry[]) {
  const kinds = TEMPLATE_CATEGORIES.map((category) => all.filter((template) => template.category === category));
  return Array.from({ length: Math.max(...kinds.map((kind) => kind.length)) }, (_, i) => kinds.flatMap((kind) => kind[i] ?? [])).flat();
}

type Feature = { name: string; text: string; link: [label: string, href: string]; picture: (props: Open) => ReactNode; /** Only to look at. */ still?: boolean };
const START: Feature["link"] = ["Start free", "/sign-up"];
const FEATURES: Feature[] = [
  { name: "Invitation", text: "It opens from an envelope with your guest's name on it. Tap one to look inside.", link: ["See all designs", "/designs"], picture: Phones },
  { name: "Event website", text: "Your programme, map and countdown on a website that works on phones and computers.", link: ["See all designs", "/designs"], picture: (props) => <Wall screens={DESIGNS} {...props} /> },
  { name: "Photo website", text: "Your wedding, newborn or pregnancy photos on a website of their own.", link: ["See the photo websites", "/albums"], picture: Albums },
  { name: "Guest list", text: "Add or import your guests, and send each one a personal link on WhatsApp.", link: START, picture: GuestScene, still: true },
  { name: "Replies", text: "Guests answer in one tap, without making an account. You see who is coming.", link: START, picture: ReplyScene, still: true },
  { name: "Table seating", text: "Start with a ready hall, then drag tables and guests. See which seats are still free.", link: START, picture: TableScene, still: true },
  { name: "Planner", text: "Keep your wedding checklist, budget and vendors in one place.", link: START, picture: PlannerScene, still: true },
  { name: "Guest photos", text: "With the guest gallery, everyone's pictures of the day come together.", link: START, picture: GuestPhotos, still: true },
];

const linkClass = "inline-flex min-h-11 items-center font-semibold text-violet underline decoration-indigo underline-offset-6 hover:decoration-2";
const Picture = ({ of: { picture: Part, still }, onOpen }: { of: Feature } & Open) => <div aria-hidden={still || undefined} className="absolute inset-0"><Part onOpen={onOpen} /></div>;

/**
 * Phones and tablets: cards to move with a finger.
 * Computers: the names, and a picture of the chosen one. The part stays on the screen while the visitor scrolls, and every
 * bit of scrolling brings the next name. How it stays is in globals.css, under .tour. Where it cannot stay
 * (reduced motion, or a very low screen) the names work as buttons only.
 */
export function Features() {
  const [chosen, setChosen] = useState(0);
  const [open, setOpen] = useState<Target | null>(null);
  const tour = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const look = () => {
      frame = 0;
      if (!tour.current || !stage.current) return;
      const way = tour.current.offsetHeight - stage.current.offsetHeight;
      if (way < 50) return;
      const gone = stage.current.getBoundingClientRect().top - tour.current.getBoundingClientRect().top;
      const at = Math.min(FEATURES.length - 0.001, Math.max(0, (gone / way) * FEATURES.length));
      setChosen(Math.floor(at));
      stage.current.style.setProperty("--f", (at % 1).toFixed(3)); // how far through this name: things in the picture shift with it
    };
    const ask = () => { frame ||= requestAnimationFrame(look); };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  const choose = (i: number) => {
    setChosen(i);
    if (!tour.current || !stage.current) return;
    const way = tour.current.offsetHeight - stage.current.offsetHeight;
    // Go to the place on the page that belongs to this name, so the next bit of scrolling goes on from there.
    if (way >= 50) scrollTo({ top: tour.current.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage.current).top) + ((i + 0.5) / FEATURES.length) * way, behavior: "instant" });
  };

  const feature = FEATURES[chosen], { name: title, text, link } = feature;
  return (
    <>
      <div className="px-5 pt-7 pb-12 lg:hidden">
        <Rail down label="What you get">
          {FEATURES.map((one) => (
            <li key={one.name} className={`${RAIL_CARD} flex flex-col`}>
              <div className={`relative h-[25rem] overflow-hidden rounded-[2rem] max-sm:h-[clamp(20.5rem,calc(100svh-18.5rem),27rem)]`}><Picture of={one} onOpen={setOpen} /></div>
              <h3 className="mt-5 text-2xl">{one.name}</h3>
              <p className="mt-1.5 flex-1 text-ink-soft">{one.text}</p>
              <Link href={one.link[1]} className={linkClass}>{one.link[0]}</Link>
            </li>
          ))}
        </Rail>
      </div>
      <div ref={tour} className="tour hidden lg:block">
        <div ref={stage} className="tour-stage flex">
          <ul className="flex w-[43vw] shrink-0 flex-col justify-center py-4 pr-12 pl-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]">
            {FEATURES.map(({ name }, i) => (
              <li key={name}>
                <h3><button type="button" aria-expanded={i === chosen} onClick={() => choose(i)} className={`tour-name flex min-h-11 w-full items-center text-left whitespace-nowrap transition-colors hover:text-violet ${i === chosen ? "text-violet" : "text-ink"}`}>{name}<svg viewBox="0 0 24 24" className={`ml-4 size-7 transition-[opacity,translate] duration-500 ${i === chosen ? "" : "-translate-x-4 opacity-0"}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg></button></h3>
                {i === chosen && <div className="pb-2"><p className="max-w-[36ch] text-lg text-ink-soft">{text}</p><Link href={link[1]} className={linkClass}>{link[0]}</Link></div>}
              </li>
            ))}
          </ul>
          <div key={title} className={`feature-picture relative min-h-0 flex-1 overflow-hidden`}><Picture of={feature} onOpen={setOpen} /></div>
        </div>
      </div>
      <PhonePreview start="computer" template={open?.wall === "designs" ? templates.find((template) => template.id === open.id) ?? null : null} onClose={() => setOpen(null)} />
      {open?.wall === "albums" && <AlbumPreview start="computer" sample={ALBUM_SAMPLES.find((sample) => sample.slug === open.id) ?? null} onClose={() => setOpen(null)} />}
    </>
  );
}
