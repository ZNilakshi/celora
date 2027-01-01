"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import table from "@/components/albums/samples/table.jpg";
import { PhonePreview } from "@/components/site/phone-preview";
import { HallPicture } from "@/components/seating/hall-picture";
import { PhoneFrame } from "@/components/ui/phone-frame";
import { Arrow } from "@/components/ui/arrow";
import { Rail, RAIL_CARD } from "@/components/ui/rail";
import { templates } from "@/generated/templates";
import { hallPlan } from "@/lib/halls";
import { Bubble, Cutout, Fly, Icon, Scene } from "./scene";
import together from "./couple/together-cut.webp";
import cream from "./flowers/cream.webp";
import pink from "./flowers/pink.webp";
import red from "./flowers/red.webp";

const paper = "w-full max-w-[21rem] rounded-3xl bg-paper p-5 text-ink shadow-[0_24px_50px_-28px_rgb(74_66_20/0.6)] md:p-7";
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
  return <div className="w-full max-w-[29rem] rounded-3xl bg-paper p-4 shadow-[0_24px_50px_-28px_rgb(74_66_20/0.6)] md:p-6"><HallPicture tables={HALL.tables} areas={HALL.areas} small label="A hall with a poruwa, tables and a dance floor" className="w-full" /></div>;
}

function Planner() {
  return (
    <div className={paper}>
      <p className="font-display text-2xl">To do</p>
      <ul className="mt-3 grid gap-3">
        {[["Book the hall", true], ["Choose the poruwa", true], ["Taste the cake", false], ["Confirm the band", false]].map(([task, done]) => (
          <li key={String(task)} className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true"><circle cx="12" cy="12" r="11" fill={done ? "#4a5a24" : "none"} stroke="#4a5a24" strokeWidth="1.6" />{done && <path d="M7 12.5l3.4 3.4L17 9" fill="none" stroke="#fffdf6" strokeWidth="2.2" />}</svg>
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
      <Block className="inset-0 bg-(--cream)" /><Block className="top-0 right-0 h-[62%] w-[46%] bg-(--dew)" /><Block className="bottom-0 left-0 h-[38%] w-[30%] bg-(--sun)" />
      <Cutout photo={red} className="top-[46%] -right-[4%] z-[4] w-[min(42cqw,44cqh)]" />
      {([["nil-manel", 23, 55, 31, [-14, 4], 0.25], ["araliya", 77, 55, 31, [14, 4], 0.35], ["poruwa-gold", 50, 51, 40, [0, 24], 0]] as [string, number, number, number, [number, number], number][]).map(([slug, x, y, size, from, wait], i) => {
        const template = templates.find((one) => one.slug === slug && one.category === "wedding");
        return template && (
          <Fly key={slug} x={x} y={y} size={size} from={from} wait={wait} z={i === 2 ? 3 : 2}>
            <button type="button" onClick={() => onOpen(template.id)} aria-label={`Look inside ${template.name}`} className="block w-full text-base transition-transform duration-300 hover:scale-105">
              <PhoneFrame><Image src={template.thumbnail} alt="" width={720} height={1520} sizes="(min-width: 1024px) 22vw, 40vw" draggable={false} className="aspect-9/19 w-full rounded-none! object-cover object-top" /></PhoneFrame>
            </button>
          </Fly>
        );
      })}
    </Scene>
  );
}

/* Signs that fly around the parts of the app */
const LETTER = "M3 6h18v12H3zM3 6.500l9 7 9-7", HEART = "M12 20C2 12.500 5 5 9 5c1.600 0 2.600 1 3 2 .400-1 1.400-2 3-2 4 0 7 7.500-3 15z", CHAIR = "M7 3v10h10V3M7 13l-1 8M17 13l1 8M7 8h10", PEOPLE = "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3.500 19c0-7 11-7 11 0M16 11a2.500 2.500 0 1 0-1-4.800M17 13.500c2.500.300 4 2.300 4 5.500", CAMERA = "M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", CAKE = "M4 20h16M5.500 20v-6h13v6M8 14v-4h8v4M12 10V6.500M12 4.500v.100";
const Big = ({ number, children }: { number: string; children: ReactNode }) => <><strong className="block font-display text-[3.6em] font-light">{number}</strong><span className="mt-[0.3em] block text-[1.45em] font-medium">{children}</span></>;
/** Part of a whole, in hundredths. */
const Ring = ({ part, children }: { part: number; children: ReactNode }) => <div className="relative grid size-[7.400em] place-items-center"><svg viewBox="0 0 100 100" className="absolute inset-0" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="9" /><circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="9" pathLength="100" strokeDasharray={`${part} 100`} strokeLinecap="round" transform="rotate(-90 50 50)" /></svg><div>{children}</div></div>;
/** A part of the app that rises from below, at a size that fits any screen. */
const Rise = ({ y = 64, size = 66, children }: { y?: number; size?: number; children: ReactNode }) => <Fly x={50} y={y} size={size} from={[0, 26]} z={3}><div className="grid justify-items-center text-base [zoom:var(--fit)]">{children}</div></Fly>;

const GuestScene = () => (
  <Scene>
    <Block className="inset-0 bg-(--butter)" /><Block className="bottom-0 left-0 h-[58%] w-[44%] bg-(--sun)" />
    <Cutout photo={cream} className="-right-[6%] -bottom-[4%] w-[min(58cqw,56cqh)]" flip />
    <Fly x={18} y={16} size={23} from={[-12, -8]} wait={0.15}><Bubble><Big number="120">Guests</Big></Bubble></Fly>
    <Fly x={48} y={13} size={16} from={[0, -12]} wait={0.25}><Bubble tone="blush"><Icon d={LETTER} /></Bubble></Fly>
    <Fly x={78} y={17} size={25} from={[12, -8]} wait={0.35}><Bubble tone="sage"><Ring part={62}><strong className="block text-[1.8em] leading-tight">62%</strong><span className="text-[1.25em]">opened</span></Ring></Bubble></Fly>
    <Fly x={9} y={46} size={14} from={[-14, 0]} wait={0.4}><Bubble tone="plum"><strong className="font-display text-[4em] font-light">+1</strong></Bubble></Fly>
    <Rise><GuestList /></Rise>
  </Scene>
);
const ReplyScene = () => (
  <Scene>
    <Block className="inset-0 bg-(--dew)" /><Block className="bottom-0 left-[8%] h-[72%] w-[50%] bg-(--cream)" />
    <Cutout photo={together} className="top-[27%] left-[9%] w-[min(50cqw,54cqh)]" still />
    <Fly x={20} y={17} size={23} from={[-12, -8]} wait={0.1}><Bubble><Big number="86">Coming</Big></Bubble></Fly>
    <Fly x={51} y={12} size={19} from={[0, -12]} wait={0.2}><Bubble tone="blush"><Big number="9">Maybe</Big></Bubble></Fly>
    <Fly x={80} y={18} size={26} from={[12, -8]} wait={0.3}><Bubble tone="sage"><Ring part={72}><strong className="block text-[1.8em] leading-tight">72%</strong><span className="text-[1.25em]">replied</span></Ring></Bubble></Fly>
    <Fly x={8} y={46} size={13} from={[-14, 0]} wait={0.35}><Bubble tone="plum"><Icon d={HEART} /></Bubble></Fly>
    <Fly x={77} y={46} size={38} from={[-16, 4]} wait={0.45} z={2}><p className="flex items-center gap-[0.600em] rounded-full bg-violet px-[1em] py-[0.700em] text-[0.820em] font-semibold whitespace-nowrap text-ivory shadow-xl"><span className="size-[1em] shrink-0 rounded-full border-[0.250em] border-ivory bg-violet" />Yes, I&apos;ll be there</p></Fly>
    <Fly x={78} y={64} size={40} from={[16, 4]} wait={0.6} z={2}><p className="rounded-[1.400em] rounded-br-[0.300em] bg-[#fffaf0] px-[1em] py-[0.700em] text-[0.740em] leading-snug font-medium text-ink shadow-xl">We can&apos;t wait to see you both!</p></Fly>
  </Scene>
);
const TableScene = () => (
  <Scene photo={table} at="50% 30%" veil="bg-[#2c3716]/25 backdrop-blur-[3px]">
    <Fly x={17} y={15} size={22} from={[-12, -8]} wait={0.15}><Bubble tone="blush"><Big number="11">Tables</Big></Bubble></Fly>
    <Fly x={47} y={11} size={15} from={[0, -12]} wait={0.25}><Bubble><Icon d={CHAIR} /></Bubble></Fly>
    <Fly x={80} y={16} size={24} from={[12, -8]} wait={0.35}><Bubble tone="sage"><Big number="24">Free seats</Big></Bubble></Fly>
    <Rise y={66} size={64}><Tables /></Rise>
  </Scene>
);
const PlannerScene = () => (
  <Scene>
    <Block className="inset-0 bg-(--dew)" /><Block className="top-[24%] right-0 h-[76%] w-[52%] bg-(--butter)" />
    <Cutout photo={pink} className="top-[30%] -left-[6%] w-[min(44cqw,46cqh)]" />
    <Fly x={18} y={17} size={24} from={[-12, -8]} wait={0.15}><Bubble tone="plum"><Big number="42">Days to go</Big></Bubble></Fly>
    <Fly x={50} y={13} size={17} from={[0, -12]} wait={0.25}><Bubble><Icon d={CAKE} /></Bubble></Fly>
    <Fly x={80} y={17} size={24} from={[12, -8]} wait={0.35}><Bubble tone="blush"><Ring part={60}><strong className="block text-[1.8em] leading-tight">60%</strong><span className="text-[1.25em]">budget</span></Ring></Bubble></Fly>
    <Fly x={9} y={48} size={14} from={[-14, 0]} wait={0.4}><Bubble tone="sage"><Icon d={CAMERA} /></Bubble></Fly>
    <Fly x={92} y={46} size={13} from={[14, 0]} wait={0.45}><Bubble><Icon d={PEOPLE} /></Bubble></Fly>
    <Rise><Planner /></Rise>
  </Scene>
);

/** One event website, on a computer and on a phone. It opens a preview. */
function Website({ onOpen }: Open) {
  const design = templates.find((one) => one.slug === "araliya" && one.category === "wedding");
  if (!design?.wide) return null;
  return (
    <Scene>
      <Block className="inset-0 bg-(--dew)" /><Block className="top-0 left-0 h-[56%] w-[42%] bg-(--sun)" /><Block className="right-0 bottom-0 h-[44%] w-[56%] bg-(--cream)" />
      <Cutout photo={pink} className="top-[56%] left-[3%] z-[4] w-[min(38cqw,40cqh)]" />
      <Fly x={48} y={38} size={84} from={[-20, 0]} z={2}>
        <button type="button" onClick={() => onOpen(design.id)} aria-label="Look inside an event website" className="block w-full overflow-hidden text-base shadow-[0_24px_40px_-18px_rgb(60_54_18/0.6)] transition-transform duration-300 hover:scale-[1.02]">
          <Image src={design.wide} alt="" width={1280} height={800} sizes="(min-width: 1024px) 48vw, 75vw" draggable={false} className="aspect-8/5 w-full rounded-none! object-cover object-top" />
        </button>
      </Fly>
      <Fly x={78} y={64} size={27} from={[18, 10]} wait={0.25} z={3}><div aria-hidden="true" className="text-base [zoom:calc(var(--fit)*0.8)]"><PhoneFrame><Image src={design.thumbnail} alt="" width={720} height={1520} sizes="(min-width: 1024px) 16vw, 25vw" draggable={false} className="aspect-9/19 w-full rounded-none! object-cover object-top" /></PhoneFrame></div></Fly>
    </Scene>
  );
}

type Open = { /** Opens the preview of a design. */ onOpen: (id: string) => void };
type Feature = { name: string; text: string; link?: [label: string, href: string]; picture: (props: Open) => ReactNode; /** Only to look at. */ still?: boolean };
const FEATURES: Feature[] = [
  { name: "Invitation", text: "It opens from an envelope with your guest's name on it. Tap one to look inside.", link: ["See all designs", "/designs"], picture: Phones },
  { name: "Event website", text: "Your programme, map and countdown on a website that works on phones and computers.", link: ["See photo websites", "/albums"], picture: Website },
  { name: "Guest list", text: "Add or import your guests, and send each one a personal link on WhatsApp.", picture: GuestScene, still: true },
  { name: "Replies", text: "Guests answer in one tap, without making an account. You see who is coming.", picture: ReplyScene, still: true },
  { name: "Table seating", text: "Start with a ready hall, then drag tables and guests. See which seats are still free.", picture: TableScene, still: true },
  { name: "Planner", text: "Keep your wedding checklist, budget and vendors in one place.", picture: PlannerScene, still: true },
];

const linkClass = "group inline-flex min-h-11 items-center gap-2.5 font-semibold text-violet underline decoration-indigo underline-offset-6 hover:decoration-2";
const Picture = ({ of: { picture: Part, still }, onOpen }: { of: Feature } & Open) => <div aria-hidden={still || undefined} className="absolute inset-0"><Part onOpen={onOpen} /></div>;

/** Where the names begin to stand still, and how far the page scrolls until they move on. Zero on phones, where they are hidden. */
function measure(tour: HTMLElement) {
  const stage = tour.firstElementChild as HTMLElement;
  return { start: tour.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0), way: tour.offsetHeight - stage.offsetHeight };
}

/**
 * Phones and tablets: cards to move with a finger.
 * Computers: the names, and a picture of the chosen one. They stay on the screen while the page scrolls through them one by one
 * (the owner's wish, so that nobody misses one). A click on a name goes to it. How long each one stays is in globals.css, under .tour.
 */
export function Features() {
  const tour = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const feature = FEATURES[chosen], { name: title, text, link } = feature;

  useEffect(() => {
    const look = () => {
      const { start, way } = measure(tour.current!);
      if (way > 0) setChosen(Math.min(FEATURES.length - 1, Math.max(0, Math.floor(((scrollY - start) / way) * FEATURES.length))));
    };
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => { removeEventListener("scroll", look); removeEventListener("resize", look); };
  }, []);

  /** Goes to the middle of its part of the way. Nothing seems to move when the names already stand still. */
  function goTo(i: number) {
    const { start, way } = measure(tour.current!);
    const still = scrollY >= start && scrollY <= start + way;
    scrollTo({ top: start + (way * (i + 0.5)) / FEATURES.length, behavior: still ? "instant" : "auto" });
  }

  return (
    <>
      <div className="px-5 pt-7 pb-12 lg:hidden">
        <Rail label="What you get">
          {FEATURES.map((one) => (
            <li key={one.name} className={`${RAIL_CARD} flex flex-col`}>
              <div className={`relative h-[25rem] overflow-hidden rounded-[2rem] max-sm:h-[clamp(20.5rem,calc(100svh-18.5rem),27rem)]`}><Picture of={one} onOpen={setOpen} /></div>
              <h3 className="mt-5 text-2xl">{one.name}</h3>
              <p className="mt-1.5 flex-1 text-ink-soft">{one.text}</p>
              {one.link && <Link href={one.link[1]} className={linkClass}>{one.link[0]}<Arrow className="size-9" /></Link>}
            </li>
          ))}
        </Rail>
      </div>
      <div ref={tour} className="tour hidden lg:block">
        <div className="tour-stage flex">
          <ul className="flex w-[43vw] shrink-0 flex-col justify-center py-4 pr-12 pl-[max(2.5rem,calc((100vw-var(--page))/2+2.5rem))]">
            {FEATURES.map(({ name }, i) => (
              <li key={name}>
                <h3><button type="button" aria-expanded={i === chosen} onClick={() => goTo(i)} className={`tour-name flex min-h-11 w-full items-center text-left whitespace-nowrap transition-colors hover:text-violet ${i === chosen ? "text-violet" : "text-ink"}`}>{name}<svg viewBox="0 0 24 24" className={`ml-4 size-7 transition-[opacity,translate] duration-500 ${i === chosen ? "" : "-translate-x-4 opacity-0"}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg></button></h3>
                {i === chosen && <div className="pb-2"><p className="max-w-[36ch] text-lg text-ink-soft">{text}</p>{link && <Link href={link[1]} className={linkClass}>{link[0]}<Arrow className="size-9" /></Link>}</div>}
              </li>
            ))}
          </ul>
          <div key={title} className={`feature-picture relative min-h-0 flex-1 overflow-hidden`}><Picture of={feature} onOpen={setOpen} /></div>
        </div>
      </div>
      <PhonePreview start="computer" template={templates.find((template) => template.id === open) ?? null} onClose={() => setOpen(null)} />
    </>
  );
}
