import type { ReactNode } from "react";

const W = "#ffffff";
const ink = { fill: "none", stroke: "#2b3350", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const soft = (colour: string, width = 2.6) => ({ fill: "none", stroke: colour, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" }) as const;
const Person = ({ x, y, colour }: { x: number; y: number; colour: string }) => <><circle cx={x} cy={y} r="5" fill={colour} /><circle cx={x} cy={y - 1.3} r="1.7" fill={W} /><path d={`M${x - 3.1} ${y + 3.5}a3.300 3.300 0 0 1 6.200 0`} fill={W} /></>;

/** White paper things in a circle of colour, one colour for each place. All drawn by us. */
const PICTURES = {
  guests: ["from-[#8f83e0] to-[#5b4bc4]", <><rect x="22" y="15" width="36" height="50" rx="5" fill={W} />{[27, 40, 53].map((y) => <g key={y}><Person x={31} y={y} colour="#7a6bdb" /><path d={`M40 ${y}h12`} {...soft("#d6d1f3")} /></g>)}</>],
  replies: ["from-[#f0b55a] to-[#df9336]", <><circle cx="40" cy="40" r="24" fill="#fffaf2" /><path d="M29 41l8 8 15-17" {...ink} strokeWidth={5} /></>],
  tables: ["from-[#8fd3ae] to-[#4fae82]", <><circle cx="40" cy="40" r="15" fill={W} /><circle cx="40" cy="40" r="6" fill="#f7d96f" />{[0, 60, 120, 180, 240, 300].map((turn) => <rect key={turn} x="34.500" y="13" width="11" height="8" rx="4" fill={W} opacity=".88" transform={`rotate(${turn} 40 40)`} />)}</>],
  photos: ["from-[#8fc0ec] to-[#4b87d0]", <><rect x="27" y="17" width="36" height="36" rx="5" fill={W} opacity=".6" transform="rotate(9 45 35)" /><rect x="16" y="22" width="41" height="40" rx="5" fill={W} /><rect x="20.500" y="26.500" width="32" height="25" rx="3" fill="#d9eafa" /><circle cx="44" cy="33" r="3.600" fill="#f7cf57" /><path d="M20.500 49l10-11 8 8 4-4 10 9.500H23a2.500 2.500 0 0 1-2.500-2.500z" fill="#6ea3df" /></>],
  checklist: ["from-[#f8df7c] to-[#e6bd3c]", <><rect x="20" y="17" width="40" height="48" rx="5" fill={W} /><rect x="31" y="12" width="18" height="9" rx="4" fill="#5a4a17" />{[31, 43, 55].map((y) => <g key={y}><path d={`M27 ${y}l3 3 5-6`} {...soft("#e2aa28", 3.2)} /><path d={`M41 ${y}h12`} {...soft("#eee3bd")} /></g>)}</>],
  budget: ["from-[#85d5d3] to-[#3fa3ac]", <><rect x="14" y="26" width="48" height="36" rx="7" fill={W} /><path d="M20 26l29-9a4 4 0 0 1 5 4v5z" fill={W} opacity=".65" /><path d="M48 38h18v13H48a6.500 6.500 0 0 1 0-13z" fill="#d5f0ef" /><circle cx="50" cy="44.500" r="3.200" fill="#f0bd3c" /><path d="M21 34h17" {...soft("#d5f0ef")} /></>],
  vendors: ["from-[#f3b09b] to-[#dc7f74]", <><path d="M19 37h42v24a3 3 0 0 1-3 3H22a3 3 0 0 1-3-3z" fill={W} /><path d="M20 18h40l6 16H14z" fill={W} opacity=".8" />{[14, 34.800, 55.600].map((x) => <path key={x} d={`M${x} 34h10.400a5.200 5.200 0 0 1-10.400 0z`} fill="#c9655c" />)}{[24.400, 45.200].map((x) => <path key={x} d={`M${x} 34h10.400a5.200 5.200 0 0 1-10.400 0z`} fill={W} />)}<rect x="25" y="46" width="12" height="18" rx="2" fill="#f6d3ca" /><rect x="43" y="46" width="12" height="9" rx="2" fill="#f6d3ca" /></>],
  drinks: ["from-[#d59fd6] to-[#a568b4]", <>{[[-11, 29, "#f3c95a"], [11, 51, "#eab6c8"]].map(([turn, x, fill]) => <g key={x} transform={`rotate(${turn} ${x} 40)`}><path d={`M${Number(x) - 9} 16h18l-1.500 17a7.500 7.500 0 0 1-15 0z`} fill={W} /><path d={`M${Number(x) - 7} 25h14l-.8 8a6.300 6.300 0 0 1-12.400 0z`} fill={String(fill)} /><path d={`M${x} 41v20M${Number(x) - 7} 62h14`} {...soft(W, 3.2)} /></g>)}</>],
  payment: ["from-[#7fa4e8] to-[#4768c0]", <><rect x="13" y="23" width="54" height="36" rx="6" fill={W} /><path d="M13 31h54v8H13z" fill="#2b3a68" /><path d="M20 49h15" {...soft("#cfdaf3", 3)} /><circle cx="54" cy="49" r="4.500" fill="#f0bd3c" opacity=".9" /><circle cx="59.500" cy="49" r="4.500" fill="#f7d96f" opacity=".9" /></>],
  family: ["from-[#f4cf8c] to-[#ec9f87]", <><circle cx="53" cy="31" r="7.500" fill={W} opacity=".7" /><path d="M43 62c0-11 3-18 10-18 8 0 13 7 13 18z" fill={W} opacity=".7" /><circle cx="31" cy="28" r="9" fill={W} /><path d="M14 63c0-13 6-21 17-21s17 8 17 21z" fill={W} /><path d="M31 58c-7-5-6-10-2.700-10 1.500 0 2.300 1 2.700 2 .4-1 1.200-2 2.700-2 3.300 0 4.300 5-2.700 10z" fill="#ea8f78" /></>],
  website: ["from-[#9bdcc4] to-[#5aa9c9]", <><rect x="13" y="20" width="54" height="41" rx="5" fill={W} /><path d="M18 26h6M27 26h6M36 26h6" {...soft("#5aa9c9", 2.400)} /><path d="M13 47c10-9 17-6 24-3s17 3 30-7v19a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5z" fill="#f9dfd6" /><path d="M26 61c9-14 24-13 41-15v10a5 5 0 0 1-5 5z" fill="#f0b8a8" /></>],
  help: ["from-[#a5cf7a] to-[#69a552]", <><path d="M40 17c15 0 26 9 26 21s-11 21-26 21c-3 0-6-.4-9-1.200-3 3-7 5-12 5 2-3 3-6 3-9-5-4-8-9-8-15.800C14 26 25 17 40 17z" fill={W} /><path d="M33.500 33c0-8.500 13-8.500 13 0 0 4.500-6.500 5-6.500 9.500" {...soft("#69a552", 4.200)} /><circle cx="40" cy="49.500" r="2.600" fill="#69a552" /></>],
} satisfies Record<string, [string, ReactNode]>;
export type PlacePicture = keyof typeof PICTURES;

export function PlaceIcon({ picture }: { picture: PlacePicture }) {
  const [ground, drawing] = PICTURES[picture];
  return (
    <span aria-hidden="true" className={`grid aspect-square place-items-center rounded-full bg-linear-to-br shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.4),0_0.7rem_1.2rem_-0.8rem_rgb(50_45_30/0.55)] transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transition-none ${ground}`}>
      <svg viewBox="0 0 80 80" className="size-[84%] drop-shadow-[0_2px_2px_rgb(30_30_50/0.16)]">{drawing}</svg>
    </span>
  );
}
