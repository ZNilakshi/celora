import type { ReactNode } from "react";

const DARK = "#5b4410", GOLD = "#e2aa28", PALE = "#fbeeb9", WHITE = "#fffefa";
const line = { fill: "none", stroke: DARK, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const sheet = (x: number, y: number, w: number, h: number, r = 4) => <rect x={x} y={y} width={w} height={h} rx={r} fill={WHITE} />;

/** What stands inside each circle: white paper things with gold parts. All drawn by us. */
const PICTURES = {
  invitation: <>{sheet(23, 15, 34, 38)}<path d="M40 37c-9-6-8-13-3.500-13 2 0 3 1.200 3.500 2.600.5-1.400 1.500-2.600 3.500-2.600 4.500 0 5.500 7-3.500 13z" fill={GOLD} /><path d="M16 35v25a4 4 0 0 0 4 4h40a4 4 0 0 0 4-4V35L40 52z" fill={PALE} /><path d="M17 63l16-15.500M63 63L47 47.500" {...line} stroke={GOLD} /></>,
  guests: <>{sheet(21, 15, 38, 50)}{[26, 40, 54].map((y, i) => <g key={y}><circle cx="30" cy={y} r="4.200" fill={i === 1 ? DARK : GOLD} /><path d={`M39 ${y}h13`} {...line} stroke="#cdbf95" /></g>)}</>,
  replies: <><path d="M18 20h44a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H42L29 65V54H18a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5z" fill={WHITE} /><path d="M29 37.500l8 8 15-17" {...line} stroke={GOLD} strokeWidth={5} /></>,
  tables: <><circle cx="40" cy="40" r="14" fill={WHITE} /><circle cx="40" cy="40" r="7" fill={PALE} />{[0, 60, 120, 180, 240, 300].map((turn) => <rect key={turn} x="35.500" y="14" width="9" height="7.500" rx="3" fill={DARK} transform={`rotate(${turn} 40 40)`} />)}</>,
  photos: <><rect x="25" y="17" width="36" height="36" rx="4" fill={PALE} transform="rotate(9 43 35)" />{sheet(17, 22, 40, 40)}<rect x="22" y="27" width="30" height="24" rx="2" fill={PALE} /><circle cx="44" cy="33.500" r="3.500" fill={GOLD} /><path d="M22 51l10-12 8 8 4-4 8 8z" fill={GOLD} /></>,
  checklist: <>{sheet(20, 17, 40, 48)}<rect x="31" y="12" width="18" height="9" rx="4" fill={DARK} />{[31, 43, 55].map((y) => <g key={y}><path d={`M27 ${y}l3 3 5-6`} {...line} stroke={GOLD} strokeWidth={3} /><path d={`M41 ${y}h12`} {...line} stroke="#cdbf95" /></g>)}</>,
  budget: <>{sheet(14, 26, 52, 32)}<circle cx="40" cy="42" r="9" fill={GOLD} /><text x="40" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill={DARK} fontFamily="sans-serif">Rs</text><path d="M20 32v0M60 52v0" {...line} strokeWidth={4} stroke={GOLD} /></>,
  vendors: <><path d="M18 36h44v26a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z" fill={WHITE} /><path d="M19 18h42l6 17H13z" fill={PALE} />{[13, 34.600].map((x) => <path key={x} d={`M${x} 35h10.800a5.400 5.400 0 0 1-10.800 0z`} fill={DARK} />)}{[23.800, 45.400, 56.200].map((x) => <path key={x} d={`M${x} 35h10.800a5.400 5.400 0 0 1-10.800 0z`} fill={WHITE} />)}<rect x="34" y="47" width="12" height="18" rx="2" fill={GOLD} /></>,
  drinks: <><g transform="rotate(-10 29 40)"><path d="M20 17h18l-2 16a7 7 0 0 1-14 0z" fill={WHITE} /><path d="M21 27h16l-1 7a7 7 0 0 1-14 0z" fill={DARK} opacity=".8" /><path d="M29 40v20M22 61h14" {...line} stroke={WHITE} strokeWidth={3} /></g><g transform="rotate(10 51 40)"><path d="M42 17h18l-2 16a7 7 0 0 1-14 0z" fill={WHITE} /><path d="M43 27h16l-1 7a7 7 0 0 1-14 0z" fill={PALE} /><path d="M51 40v20M44 61h14" {...line} stroke={WHITE} strokeWidth={3} /></g></>,
  publish: <><path d="M66 16L13 37l20 9z" fill={WHITE} /><path d="M66 16L33 46l2 18 9-12z" fill={PALE} /><path d="M66 16L44 52l12 6z" fill={WHITE} /></>,
  family: <><circle cx="29" cy="30" r="8.500" fill={WHITE} /><circle cx="52" cy="32" r="7" fill={PALE} /><path d="M42 60c0-9 3-16 10-16s13 6 13 16z" fill={PALE} /><path d="M13 62c0-12 6-19 16-19s16 7 16 19z" fill={WHITE} /></>,
  help: <><circle cx="40" cy="40" r="23" fill={WHITE} /><path d="M33 34c0-9 14-9 14 0 0 5-7 5.500-7 11" {...line} strokeWidth={4.500} stroke={GOLD} /><circle cx="40" cy="53" r="2.800" fill={DARK} /></>,
} satisfies Record<string, ReactNode>;
export type Picture = keyof typeof PICTURES;

const GROUNDS = ["from-[#f7d767] to-[#eeb932]", "from-[#fbe9a2] to-[#f3cf57]", "from-[#f5c95a] to-[#dfa02b]"];

/** A picture in a gold circle. `turn` picks one of three golds, so neighbours differ. */
export function RoundIcon({ picture, turn }: { picture: Picture; turn: number }) {
  return (
    <span aria-hidden="true" className={`grid aspect-square place-items-center rounded-full bg-linear-to-br shadow-[0_0.8rem_1.3rem_-0.8rem_rgb(120_84_8/0.6),inset_0_0_0_2px_rgb(255_255_255/0.45)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 motion-reduce:transition-none ${GROUNDS[turn % 3]}`}>
      <svg viewBox="0 0 80 80" className="size-[78%]">{PICTURES[picture]}</svg>
    </span>
  );
}
