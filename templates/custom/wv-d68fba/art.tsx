const LEAF = "var(--c1f6a4f,#1f6a4f)";
const LEAF_LIGHT = "var(--c3b8d67,#3b8d67)";
const STRAW = "var(--ccf9a45,#cf9a45)";
const STRAW_DARK = "var(--c99682a,#99682a)";
const STRAW_LIGHT = "var(--ceac47c,#eac47c)";
const YELLOW = "var(--cf8c834,#f8c834)";
const BROWN = "var(--c5a3a22,#5a3a22)";

/** A palm leaf: a curved stem with narrow leaves hanging from it. */
function PalmLeaf({ from, bend, to, length, count }: { from: [number, number]; bend: [number, number]; to: [number, number]; length: number; count: number }) {
  const leaves = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const at = (axis: 0 | 1) => Math.round((1 - t) ** 2 * from[axis] + 2 * t * (1 - t) * bend[axis] + t ** 2 * to[axis]);
    // Longest in the middle, and leaning towards the tip.
    const size = Math.round(length * (0.55 + 0.45 * Math.sin(Math.PI * t)) * (i % 3 === 1 ? 0.84 : 1));
    return { x: at(0), y: at(1), size, turn: 26 - Math.round(t * 14) + (i % 2) * 9, light: i % 2 === 1 };
  });
  return (
    <g>
      {leaves.map((leaf, i) => <path key={i} d={`M-4 0C-8 ${leaf.size * 0.4}-4 ${leaf.size * 0.8} 0 ${leaf.size} 5 ${leaf.size * 0.75} 8 ${leaf.size * 0.35} 4 0z`} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn})`} fill={leaf.light ? LEAF_LIGHT : LEAF} />)}
      <path d={`M${from}Q${bend} ${to}`} fill="none" stroke="var(--c174f3b,#174f3b)" strokeWidth="6" strokeLinecap="round" />
    </g>
  );
}

/** A baby bird looking out. */
const Chick = ({ x, y, turn = 0, open = false }: { x: number; y: number; turn?: number; open?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M-3-17C-5-24-1-27 1-29M2-17C3-23 7-25 9-26" fill="none" stroke="var(--cd99f1d,#d99f1d)" strokeWidth="2.4" strokeLinecap="round" />
    <circle r="18" fill="var(--cffdf78,#ffdf78)" />
    <circle cx="-7" cy="-3" r="2.8" fill="var(--c2b1b10,#2b1b10)" /><circle cx="7" cy="-3" r="2.8" fill="var(--c2b1b10,#2b1b10)" />
    <circle cx="-11" cy="4" r="3.4" fill="var(--cf4a58b,#f4a58b)" /><circle cx="11" cy="4" r="3.4" fill="var(--cf4a58b,#f4a58b)" />
    {open ? <><path d="M-6 3L0-3 6 3 0 12z" fill="var(--ce2762b,#e2762b)" /><path d="M-3.5 3H3.5L0 8z" fill="var(--c8d2f22,#8d2f22)" /></> : <path d="M-5 2H5L0 9z" fill="var(--ce2762b,#e2762b)" />}
  </g>
);

/** The big nest, hanging from its own top point. */
function Nest() {
  return (
    <g>
      <path d="M0-6C-3 14 3 26 0 48" fill="none" stroke={STRAW_DARK} strokeWidth="5" strokeLinecap="round" />
      <path d="M-5 36C-10 62-72 78-76 140-79 192-40 216 2 216 46 216 80 190 76 138 72 78 11 62 5 36z" fill={STRAW} />
      {/* woven straw */}
      <g fill="none" strokeLinecap="round" strokeWidth="3">
        <path d="M-22 74C-4 84 14 82 28 78M-48 96C-22 108 24 108 50 98M-72 166C-42 196 40 198 72 164M-60 188C-30 210 30 211 60 186M-74 128C-68 120-60 112-50 108M74 126C68 118 60 112 52 108" stroke={STRAW_LIGHT} />
        <path d="M-12 60C-2 66 8 66 16 62M-36 84C-12 96 18 96 42 88M-62 108C-52 102-46 100-38 100M64 110C56 104 48 102 40 101M-74 152C-70 164-62 174-52 180M74 150C70 164 62 174 52 180M-40 204C-14 214 18 214 44 202" stroke={STRAW_DARK} />
        <path d="M-70 120l-13-7M-76 158l-12 6M74 172l13 5M70 112l12-8M-34 210l-7 11M22 215l4 12M-6 216l-2 9" stroke={STRAW} />
      </g>
      <ellipse cx="0" cy="143" rx="50" ry="38" fill={STRAW_DARK} />
      <ellipse cx="0" cy="145" rx="44" ry="32" fill="var(--c4b2d18,#4b2d18)" />
      <Chick x={-20} y={150} turn={-8} />
      <Chick x={19} y={147} turn={9} open />
      {/* the front edge, over the chicks */}
      <path d="M-50 146C-46 186 46 186 50 146 40 172-40 172-50 146z" fill={STRAW} />
      <path d="M-44 160C-24 180 24 180 44 160" fill="none" stroke={STRAW_LIGHT} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

/** A small nest with the long doorway that weaver birds make. */
const SmallNest = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0-20V24" stroke={STRAW_DARK} strokeWidth="4" strokeLinecap="round" />
    <path d="M-3 14C-6 34-36 42-37 76-38 104-16 112 4 110 8 122 6 136 8 148H30C32 128 42 108 38 78 34 44 6 34 3 14z" fill={STRAW} />
    <path d="M-18 48C-4 56 12 54 24 48M-32 66C-12 76 16 76 34 66M-35 86C-16 98 14 98 36 86M10 128H30" fill="none" stroke={STRAW_LIGHT} strokeWidth="3" strokeLinecap="round" />
    <path d="M8 148H30" stroke={STRAW_DARK} strokeWidth="5" strokeLinecap="round" />
  </g>
);

/** A weaver bird, facing left. Its feet are at the bottom point. */
function WeaverBird({ x, y, size = 1, flip = false, straw = false }: { x: number; y: number; size?: number; flip?: boolean; straw?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      <path d="M24-22L58-4 50 6 16-10z" fill={BROWN} />
      <path d="M-4-8L-7 2M8-7L7 3" stroke="var(--ca5673b,#a5673b)" strokeWidth="3" strokeLinecap="round" />
      <path d="M-26-46C-32-20-14-4 6-5 24-6 34-16 34-26 24-40 6-44-2-58z" fill={YELLOW} />
      <circle cx="-15" cy="-52" r="17" fill={YELLOW} />
      <path d="M-31-56C-24-61-10-60-4-52-6-42-16-37-24-39z" fill={BROWN} />
      <path d="M-29-56L-46-47-26-43z" fill="var(--c3a2a20,#3a2a20)" />
      <circle cx="-17" cy="-52" r="3.4" fill="var(--cffffff,#ffffff)" /><circle cx="-17.5" cy="-52" r="2" fill="var(--c1c120b,#1c120b)" />
      <path d="M-4-36C10-40 32-30 40-14 24-6 2-10-4-36z" fill="var(--c7d5532,#7d5532)" />
      <path d="M4-29C14-29 24-23 30-15M6-21C13-19 19-16 23-13" fill="none" stroke="var(--ce9c98f,#e9c98f)" strokeWidth="2.6" strokeLinecap="round" />
      {straw && <path d="M-60-58C-50-48-40-46-28-36" fill="none" stroke={LEAF} strokeWidth="3.5" strokeLinecap="round" />}
    </g>
  );
}

/** The top of the invitation: one family of weaver birds under a palm leaf. The nest moves gently. */
export function NestScene({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 330" className={className} aria-hidden="true" overflow="visible">
      <style>{"@keyframes nest-sway{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}"}</style>
      <SmallNest x={52} y={74} size={0.74} />
      <SmallNest x={322} y={70} size={0.58} />
      <g transform="translate(180 52)">
        <g className="motion-safe:animate-[nest-sway_4s_ease-in-out_infinite_alternate]"><Nest /></g>
      </g>
      <PalmLeaf from={[400, 4]} bend={[200, 50]} to={[-40, 34]} length={74} count={30} />
      <WeaverBird x={304} y={266} size={0.98} straw />
      <WeaverBird x={56} y={300} size={0.9} flip />
      {/* the twigs they sit on */}
      <path d="M380 262C340 272 306 268 268 270M322 268l-14 14" fill="none" stroke="var(--c6d4a2b,#6d4a2b)" strokeWidth="6" strokeLinecap="round" />
      <path d="M-20 296C16 306 60 300 98 304M36 302l16 12" fill="none" stroke="var(--c6d4a2b,#6d4a2b)" strokeWidth="6" strokeLinecap="round" />
      <path d="M268 270c-10-10-20-9-26-5 8 8 17 9 26 5zM308 282c-3 11-11 15-18 15 0-9 7-15 18-15z" fill={LEAF_LIGHT} />
      <path d="M98 304c9-10 19-10 26-6-8 8-17 10-26 6zM52 314c2 9 9 13 17 13-1-9-8-13-17-13z" fill={LEAF_LIGHT} />
    </svg>
  );
}

/** Palm leaves along the top of a section. Repeated, so they keep their size on wide screens. */
export const LeafEdge = () => (
  <div className="flex overflow-hidden" aria-hidden="true">
    {Array.from({ length: 8 }, (_, i) => (
      <svg key={i} viewBox="0 0 360 56" className="block w-[22.5rem] shrink-0" overflow="visible">
        <PalmLeaf from={[0, 0]} bend={[180, 0]} to={[360, 0]} length={44} count={30} />
      </svg>
    ))}
  </div>
);

/** Two birds on one twig, for the end of the page. */
export const BirdPair = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 240 90" className={className} aria-hidden="true">
    <path d="M14 78C80 86 160 74 226 80" fill="none" stroke="var(--c6d4a2b,#6d4a2b)" strokeWidth="6" strokeLinecap="round" />
    <WeaverBird x={70} y={78} flip />
    <WeaverBird x={170} y={76} />
  </svg>
);

export const EggMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 48 40" className={className} aria-hidden="true">
    <ellipse cx="17" cy="17" rx="9" ry="12" transform="rotate(-12 17 17)" fill="var(--cffffff,#ffffff)" stroke="var(--c9cc3d0,#9cc3d0)" strokeWidth="1.5" />
    <ellipse cx="31" cy="17" rx="9" ry="12" transform="rotate(12 31 17)" fill="var(--cfbe0e8,#fbe0e8)" stroke="var(--cdda5b8,#dda5b8)" strokeWidth="1.5" />
    <path d="M3 21C6 42 42 42 45 21 34 29 14 29 3 21z" fill={STRAW} />
    <path d="M8 29C18 35 30 35 40 29" fill="none" stroke={STRAW_DARK} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export function ChickSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill={STRAW} />
      <circle r="42" fill="none" stroke={STRAW_DARK} strokeWidth="4" strokeDasharray="13 7" strokeLinecap="round" />
      <circle r="33" fill="var(--c4b2d18,#4b2d18)" />
      <g transform="translate(0 5) scale(1.3)"><Chick x={0} y={0} /></g>
    </svg>
  );
}
