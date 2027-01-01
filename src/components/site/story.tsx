"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import close from "./couple/close-cut.webp";
import spin from "./couple/spin.jpg";
import tulips from "./flowers/bouquet.webp";
import { Cutout } from "./scene";

const card = "rounded-3xl bg-white p-4 shadow-[0_18px_44px_-20px_rgb(70_12_24/0.35)] ring-1 ring-line xl:p-5";
/** A small sign, for phones. */
const pill = "flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-violet shadow-lg";
const between = (value: number) => Math.min(1, Math.max(0, value));

/** One small part of WedVibe. It comes from the side given by x and y, in rem. */
function Piece({ at, x = 0, y = 0, children }: { at: string; x?: number; y?: number; children: ReactNode }) {
  return <div className={`story-piece ${at}`} style={{ "--from-x": x, "--from-y": y } as CSSProperties}>{children}</div>;
}

const TINTS = ["bg-[#f3cfc4]", "bg-[#f3cfc9]", "bg-[#dfe6d6]", "bg-[#f3e0c0]", "bg-[#eccad2]"];
const Face = ({ letter, i, className = "size-11" }: { letter: string; i: number; className?: string }) => (
  <span className={`grid shrink-0 place-items-center rounded-full border-2 border-white font-semibold text-violet ${TINTS[i % TINTS.length]} ${className}`}>{letter}</span>
);

const Tick = () => <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="#b23a4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>;

function Household() {
  return (
    <div className={`${card} w-60`}>
      {["Malini", "Sunil"].map((name, i) => <p key={name} className="flex items-center gap-3 py-1.5"><Face letter={name[0]} i={i} /><span className="leading-tight"><strong className="block font-semibold">{name}</strong><span className="text-sm text-indigo">Coming</span></span></p>)}
      <p className="mt-2 rounded-xl bg-indigo py-2.5 text-center font-semibold text-white">One reply, 2 seats</p>
    </div>
  );
}

function MapCard() {
  const pin = "M0 0C-14-16-16-24-16-30A16 16 0 0 1 16-30C16-24 14-16 0 0z";
  return (
    <div className="w-72 overflow-hidden rounded-3xl border-6 border-[#f3dcc8] bg-[#fffaf0] xl:w-80">
      <svg viewBox="0 20 320 166" className="block w-full">
        <path d="M-10 40L90 70 190 30 330 60M-10 120L70 130 150 100 330 140M-10 190L110 180 220 200 330 180M60-10L50 90 90 220M150-10L160 110 130 220M250-10L230 90 270 220M-10 80L160 60 330 100" fill="none" stroke="#f9dfc6" strokeWidth="6" />
        <path d="M20 26L92 72 152 98 158 142 226 158 262 176" fill="none" stroke="#b23a4a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={pin} transform="translate(20 30) scale(.7)" fill="#ee8791" /><path d={pin} transform="translate(262 178) scale(1.15)" fill="#7a0f1f" /><circle cx="262" cy="144" r="6" fill="#ffffff" />
      </svg>
      <p className="flex justify-between bg-white px-4 py-3 text-sm font-semibold"><span>The Lakeside Hall</span><span className="text-indigo">Get directions</span></p>
    </div>
  );
}

const Numbers = ({ className }: { className: string }) => (
  <dl className={className}>{[["120", "Guests"], ["86", "Coming"], ["9", "Maybe"], ["25", "Waiting"]].map(([number, label]) => <div key={label} className="flex flex-col-reverse"><dt className="text-ink-soft">{label}</dt><dd className="font-display text-3xl leading-none text-violet xl:text-4xl">{number}</dd></div>)}</dl>
);

function Sent() {
  return (
    <ul className={`${card} grid w-60 gap-1 p-2! xl:p-2.5!`}>
      {["Invitation sent", "Invitation opened", "Reply received"].map((text, i) => <li key={text} className={`flex min-h-11 items-center gap-3 rounded-2xl px-3 font-medium ${i === 1 ? "bg-mist" : ""}`}><Tick />{text}</li>)}
    </ul>
  );
}

function Plans() {
  const icons: [string, string][] = [
    ["Checklist", "M5 4h14v17H5zM8.5 9.5l1.3 1.3 2.2-2.4M14 10h2.5M8.5 15l1.3 1.3 2.2-2.4M14 15.5h2.5"],
    ["Budget", "M3.5 7h17v12h-17zM3.5 11h17M15 15.5h2.5M6 7l9-3.5L16 7"],
    ["Vendors", "M4 10l1.5-5.5h13L20 10M4 10c0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0 0 3 4 3 4 0M5.5 12.5V20h13v-7.5"],
    ["Drinks", "M5 4h14l-7 8.5zM12 12.5V20M8 20h8"],
  ];
  return <ul className="grid gap-5">{icons.map(([name, d]) => <li key={name} className="grid justify-items-center gap-1 text-sm font-semibold"><svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="#7a0f1f" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>{name}</li>)}</ul>;
}

function Programme() {
  return (
    <div className="w-72 overflow-hidden rounded-3xl bg-white shadow-[0_18px_44px_-20px_rgb(70_12_24/0.35)] xl:w-80">
      <div className="flex items-center gap-4 bg-[#f7e0da] p-4">
        <p className="w-16 shrink-0 overflow-hidden rounded-xl bg-white text-center"><span className="block bg-violet py-0.5 text-sm font-semibold text-white">Nov</span><span className="block py-1 font-display text-3xl leading-tight">20</span></p>
        <p className="leading-snug"><strong className="block text-lg font-semibold">Poruwa ceremony</strong><span className="text-ink-soft">9.42 am, nekath time</span></p>
      </div>
      <ul className="grid gap-2 px-4 py-3.5">{[["10.28 am", "Lighting the lamp"], ["12.30 pm", "Lunch"]].map(([time, name]) => <li key={time} className="flex justify-between"><span>{name}</span><span className="font-semibold text-indigo">{time}</span></li>)}</ul>
    </div>
  );
}

function Table() {
  return (
    <div className="flex items-center">
      <span className="z-10 -mr-3 rounded-full bg-white px-4 py-2 font-semibold whitespace-nowrap text-violet shadow-md ring-1 ring-line">Table 4 <span className="ml-1.5">8</span></span>
      {["A", "R", "D", "K", "S"].map((letter, i) => <Face key={letter} letter={letter} i={i} className={`size-12 text-lg md:size-14 xl:size-16 ${i ? "-ml-4" : ""}`} />)}
      <span className="-ml-4 grid size-12 place-items-center rounded-full bg-mist text-lg text-indigo md:size-14 xl:size-16">+3</span>
    </div>
  );
}

const Message = () => (
  <div className="w-64 rounded-3xl bg-[#f7e0da] p-4">
    <p className="w-fit rounded-full bg-indigo px-3 py-1 text-sm font-semibold text-white">Message for the hosts</p>
    <p className="mt-3 rounded-2xl bg-white px-4 py-3">We can&apos;t wait to dance with you both!</p>
  </div>
);

const Photo = () => (
  <div className="w-36">
    <Image src={spin} alt="" sizes="12rem" className="object-[35%_45%] aspect-4/5 w-full rounded-full! border-4 border-white object-cover shadow-[0_18px_44px_-20px_rgb(70_12_24/0.45)]" /><p className="mt-2 text-center text-sm">Shared by Kamala</p>
  </div>
);

/** The couple and three tulips over two blocks of colour. */
const Bouquet = () => (
  <>
    <div className="absolute top-[18%] right-0 bottom-0 w-[60%] bg-(--rose)" /><div className="absolute top-[48%] bottom-0 left-[6%] w-[46%] bg-violet" />
    <div className="absolute inset-x-0 -top-[10%] bottom-0 overflow-hidden"><Cutout photo={close} className="top-[7%] left-[47%] w-[46%]" still sizes={SIZES} /></div>
    <Cutout photo={tulips} className="bottom-0 left-0 w-[56%]" sizes={SIZES} />
  </>
);
const SIZES = "(min-width: 768px) 40vw, 65vw";

/**
 * The top of the home page. A poster with a very large word and three flowers. The flowers move to the middle while the visitor scrolls,
 * and the parts of WedVibe gather around them. Phones have fewer parts. How they move is in globals.css, under .story.
 */
export function Story() {
  const root = useRef<HTMLElement>(null);
  const words = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => {
      frame = 0;
      const section = root.current;
      if (!section) return;
      const begin = innerWidth < 768 ? 0.15 : 0.4; // a phone has less room to wait
      const way = section.offsetHeight - innerHeight;
      const done = still.matches || way < 50 ? 0 : between(-section.getBoundingClientRect().top / (way * 0.85));
      section.style.setProperty("--p", String(between(done / 0.75)));
      section.style.setProperty("--q", String(between((done - begin) / (1 - begin))));
      // Buttons that cannot be seen cannot be pressed.
      if (words.current) words.current.inert = done > 0.22;
    };
    const ask = () => { frame ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <section ref={root} className="story">
      <div className="story-stage">
        <div aria-hidden="true" className="story-ground absolute inset-0"><div className="absolute inset-0 bg-(--blush)" /><div className="absolute bottom-0 left-0 h-[28%] w-full bg-violet md:h-[62%] md:w-[20%]" /><div className="absolute top-0 right-0 h-[44%] w-[26%] bg-(--rose) md:h-[58%] md:w-[20%]" /></div>
        <div className="story-first absolute inset-0">
          <div ref={words} className="story-words absolute inset-0">
            <h1>
              <span className="poster-word story-word text-violet">Invite</span>{" "}
              <span className="story-line">everyone by name.</span>
            </h1>
            <div className="story-text">
              <p className="max-w-[34ch] text-lg md:text-xl">Make an online invitation for your wedding or party, share it on WhatsApp and see who is coming.</p>
              <div className="mt-5 flex flex-wrap gap-2.5 md:mt-7 sm:gap-3">
                <a href="#designs" className={buttonClass("primary", "px-5! max-md:border-ivory! max-md:bg-ivory! max-md:text-violet! sm:px-8!")}>Choose a design</a>
                <a href="#plans" className={buttonClass("secondary", "px-5! max-md:border-ivory! max-md:text-ivory! sm:px-8!")}>See the plans</a>
              </div>
            </div>
          </div>
          <div aria-hidden="true" className="story-picture"><Bouquet /></div>
        </div>
        <div className="story-pieces pointer-events-none absolute inset-0">
          <div aria-hidden="true" className="story-still"><Bouquet /></div>
          <Piece at="inset-x-5 top-[49.5%] text-center md:inset-x-[31%] md:top-[63%]" y={6}>
            <h2 className="text-[clamp(1.9rem,3.6vw,3.25rem)]">One link for the whole celebration.</h2>
          </Piece>
          <div aria-hidden="true">
            <Piece at="inset-x-5 top-[10.5%] md:hidden" x={-20}><Numbers className="grid grid-cols-4 text-center text-sm" /></Piece>
            <Piece at="top-[21%] left-4 md:hidden" x={-16} y={-4}><p className={pill}><Tick />Reply received</p></Piece>
            <Piece at="top-[42%] right-4 md:hidden" x={16} y={4}><p className={pill}>We can&apos;t wait!</p></Piece>
            <Piece at="hidden lg:block top-[19%] left-[2.5%]" x={-22} y={-4}><Household /></Piece>
            <Piece at="hidden lg:block top-[49%] left-[1%]" x={-26}><MapCard /></Piece>
            <Piece at="hidden xl:block top-[19%] left-[23.5%]" x={-12}><Numbers className="grid gap-3" /></Piece>
            <Piece at="hidden lg:block top-[19%] right-[2.5%]" x={22} y={-4}><Sent /></Piece>
            <Piece at="hidden xl:block top-[23%] right-[24%]" x={12}><Plans /></Piece>
            <Piece at="hidden lg:block top-[42%] right-[4%]" x={24}><Message /></Piece>
            <Piece at="top-[60%] left-1/2 -ml-36 md:top-auto md:left-auto md:right-[3%] md:bottom-[5%] md:ml-0" x={20} y={14}><Programme /></Piece>
            <Piece at="hidden xl:block right-[25%] bottom-[7%]" x={6} y={18}><Photo /></Piece>
            <Piece at="bottom-[4.5%] inset-x-0 flex justify-center md:right-auto md:left-1/2 md:block md:bottom-[4%] md:-ml-72 lg:-ml-40 xl:left-[47%]" y={18}><Table /></Piece>
          </div>
        </div>
      </div>
    </section>
  );
}
