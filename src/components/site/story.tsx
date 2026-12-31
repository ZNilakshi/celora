"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { SCENES } from "@/components/albums/scenes";
import { HeroScene, Wave } from "@/components/site/hero-scene";
import { buttonClass } from "@/components/ui/button";

const card = "rounded-3xl bg-white p-4 shadow-[0_18px_44px_-20px_rgb(43_24_110/0.35)] ring-1 ring-line xl:p-5";
const between = (value: number) => Math.min(1, Math.max(0, value));

/** One small part of WedVibe. It comes from the side given by x and y, in rem. */
function Piece({ at, x = 0, y = 0, children }: { at: string; x?: number; y?: number; children: ReactNode }) {
  return <div className={`story-piece ${at}`} style={{ "--from-x": x, "--from-y": y } as CSSProperties}>{children}</div>;
}

const TINTS = ["bg-[#ffd9cc]", "bg-[#cfd3ff]", "bg-[#d3ecdc]", "bg-[#ffe6b8]", "bg-[#f3d3ee]"];
const Face = ({ letter, i, className = "size-11" }: { letter: string; i: number; className?: string }) => (
  <span className={`grid shrink-0 place-items-center rounded-full border-2 border-white font-semibold text-violet ${TINTS[i % TINTS.length]} ${className}`}>{letter}</span>
);

function Sprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 90 120" className={`absolute ${className}`}>
      <path d="M12 116C22 76 40 40 74 10" fill="none" stroke="#6f9a78" strokeWidth="2" />
      {[[18, 94, -50], [22, 84, 70], [31, 66, -44], [36, 56, 78], [48, 38, -36], [54, 30, 86], [72, 12, 40]].map(([x, y, turn], i) => <path key={i} d="M0 0C-9-8-10-22 0-34 10-22 9-8 0 0z" transform={`translate(${x} ${y}) rotate(${turn})`} fill={i % 2 ? "#9dc0a0" : "#7ba985"} />)}
    </svg>
  );
}

const Tick = () => <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="#5457e0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>;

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
    <div className="w-72 overflow-hidden rounded-3xl border-6 border-[#ffeccd] bg-[#fffaf0] xl:w-80">
      <svg viewBox="0 20 320 166" className="block w-full">
        <path d="M-10 40L90 70 190 30 330 60M-10 120L70 130 150 100 330 140M-10 190L110 180 220 200 330 180M60-10L50 90 90 220M150-10L160 110 130 220M250-10L230 90 270 220M-10 80L160 60 330 100" fill="none" stroke="#f9dfc6" strokeWidth="6" />
        <path d="M20 26L92 72 152 98 158 142 226 158 262 176" fill="none" stroke="#5457e0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={pin} transform="translate(20 30) scale(.7)" fill="#ee8791" /><path d={pin} transform="translate(262 178) scale(1.15)" fill="#4b2382" /><circle cx="262" cy="144" r="6" fill="#ffffff" />
      </svg>
      <p className="flex justify-between bg-white px-4 py-3 text-sm font-semibold"><span>The Lakeside Hall</span><span className="text-indigo">Get directions</span></p>
    </div>
  );
}

function Card() {
  return (
    <div className="relative w-56">
      <Sprig className="-top-14 -right-12 w-24" /><Sprig className="-bottom-6 -left-14 w-24 -scale-x-100" />
      <div className="relative rounded-2xl bg-[#fff7ec] px-5 py-8 text-center shadow-[0_18px_44px_-20px_rgb(43_24_110/0.35)]">
        <p className="text-sm text-ink-soft">Together with their families</p><p className="mt-2 font-display text-3xl leading-tight">Nethmi &amp; Kavindu</p><p className="mt-3 text-sm">20 November 2027, Kandy</p>
      </div>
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
  return <ul className="grid gap-5">{icons.map(([name, d]) => <li key={name} className="grid justify-items-center gap-1 text-sm font-semibold"><svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="#4b2382" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>{name}</li>)}</ul>;
}

function Programme() {
  return (
    <div className="w-72 overflow-hidden rounded-3xl bg-white shadow-[0_18px_44px_-20px_rgb(43_24_110/0.35)] xl:w-80">
      <div className="flex items-center gap-4 bg-[#fde9e4] p-4">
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
  <div className="w-64 rounded-3xl bg-[#e4f0ff] p-4">
    <p className="w-fit rounded-full bg-indigo px-3 py-1 text-sm font-semibold text-white">Message for the hosts</p>
    <p className="mt-3 rounded-2xl bg-white px-4 py-3">We can&apos;t wait to dance with you both!</p>
  </div>
);

const Photo = () => (
  <div className="relative w-36 rotate-3 rounded-2xl bg-white p-2 pb-3 shadow-[0_18px_44px_-20px_rgb(43_24_110/0.45)]">
    <div className="aspect-square overflow-hidden rounded-xl"><SCENES.bouquet /></div><p className="mt-2 text-center text-sm">Shared by Kamala</p>
  </div>
);

/**
 * The top of the home page. The picture fills the screen, then shrinks while the visitor scrolls,
 * and the parts of WedVibe gather around it. How they move is in globals.css, under .story.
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
      const way = section.offsetHeight - innerHeight;
      const done = still.matches ? 0 : between(-section.getBoundingClientRect().top / (way * 0.85));
      section.style.setProperty("--p", String(between(done / 0.75)));
      section.style.setProperty("--q", String(between((done - 0.4) / 0.6)));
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
        <div className="story-first absolute inset-0">
          <div className="story-picture"><HeroScene /><Wave className="story-wave absolute inset-x-0 -bottom-px text-ivory" /></div>
          <div ref={words} className="story-words relative px-5 pt-36 text-center text-ivory md:pt-[max(9.5rem,17svh)]">
            <h1 className="mx-auto max-w-[15ch] text-[clamp(2.75rem,6.4vw,5.25rem)]">Invite everyone by name.</h1>
            <p className="mx-auto mt-5 max-w-[38ch] text-lg text-balance md:text-xl">Make an online invitation for your wedding or party, share it on WhatsApp and see who is coming.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2.5 sm:gap-3">
              <a href="#designs" className={buttonClass("light", "px-5! sm:px-8!")}>Choose a design</a>
              <a href="#plans" className={buttonClass("light", "bg-violet-deep/70! px-5! text-ivory! hover:bg-violet-deep! sm:px-8!")}>See the plans</a>
            </div>
          </div>
        </div>
        <div className="story-pieces pointer-events-none absolute inset-0">
          <div className="story-still absolute top-[24%] left-1/2 h-[32%] w-4/5 -translate-x-1/2 overflow-hidden rounded-2xl md:top-[21%] md:h-[36%] md:w-[36%]"><HeroScene /></div>
          <Piece at="inset-x-5 top-[61%] text-center md:inset-x-[31%] md:top-[63%]" y={6}>
            <h2 className="text-[clamp(1.9rem,3.6vw,3.25rem)]">One link for the whole celebration.</h2>
          </Piece>
          <div aria-hidden="true">
            <Piece at="hidden lg:block top-[19%] left-[2.5%]" x={-22} y={-4}><Household /></Piece>
            <Piece at="hidden lg:block top-[49%] left-[1%]" x={-26}><MapCard /></Piece>
            <Piece at="hidden md:block bottom-[4%] left-[8%] xl:left-[17%]" x={-20} y={14}><Card /></Piece>
            <Piece at="hidden xl:block top-[24%] left-[23.5%]" x={-12}><Numbers className="grid gap-5" /></Piece>
            <Piece at="hidden lg:block top-[19%] right-[2.5%]" x={22} y={-4}><Sent /></Piece>
            <Piece at="hidden xl:block top-[23%] right-[24%]" x={12}><Plans /></Piece>
            <Piece at="hidden lg:block top-[47%] right-[4%]" x={24}><Message /></Piece>
            <Piece at="hidden md:block right-[3%] bottom-[5%]" x={20} y={14}><Programme /></Piece>
            <Piece at="hidden xl:block right-[25%] bottom-[7%]" x={6} y={18}><Photo /></Piece>
            <Piece at="bottom-[4%] left-1/2 -ml-40 hidden md:block xl:left-[47%]" y={18}><Table /></Piece>
            {/* phones */}
            <Piece at="top-[13%] inset-x-5 md:hidden" y={-10}><Numbers className="grid grid-cols-4 text-center" /></Piece>
            <Piece at="bottom-[9%] inset-x-0 grid justify-items-center md:hidden" y={14}><Table /></Piece>
          </div>
        </div>
      </div>
    </section>
  );
}
