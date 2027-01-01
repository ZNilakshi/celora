const INK = "var(--c43283a,#43283a)";
const LEAF = "M0 0C-11-7-13-24 0-36 13-24 11-7 0 0z";

const Leaf = ({ x, y, turn, size = 1, fill = "var(--c5b9a83,#5b9a83)" }: { x: number; y: number; turn: number; size?: number; fill?: string }) => (
  <path d={LEAF} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`} fill={fill} />
);

const Blossom = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    {[0, 72, 144, 216, 288].map((turn) => <ellipse key={turn} cy="-9" rx="6.5" ry="9" transform={`rotate(${turn})`} fill="var(--cffffff,#ffffff)" stroke="var(--cf0a5a0,#f0a5a0)" strokeWidth="1.2" />)}
    <circle r="4.4" fill="var(--cf2b04c,#f2b04c)" />
  </g>
);

/** Stands on 0,0 and looks right. */
function Bird({ x, y, size, flip = false, body, wing }: { x: number; y: number; size: number; flip?: boolean; body: string; wing: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      <path d="M-6-8V2M8-8V2" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d="M-30-28L-66-14-60-30z" fill={wing} />
      <path d="M-38-26C-38-6-14-4 4-6 30-8 40-28 38-48 36-70 8-74 2-54-2-40-38-44-38-26z" fill={body} />
      <path d="M-34-28C-28-44-6-42 8-32 0-16-22-12-34-28z" fill={wing} />
      <path d="M37-54L52-48 37-43z" fill="var(--cf2b04c,#f2b04c)" />
      <circle cx="24" cy="-52" r="3.6" fill={INK} />
      <circle cx="17" cy="-42" r="4.6" fill="var(--cf0918c,#f0918c)" fillOpacity="0.75" />
    </g>
  );
}

function NestShape() {
  return (
    <g>
      <ellipse cx="-24" cy="-10" rx="16" ry="21" transform="rotate(-10 -24 -10)" fill="var(--cbfe3df,#bfe3df)" />
      <ellipse cx="24" cy="-10" rx="16" ry="21" transform="rotate(10 24 -10)" fill="var(--cfff3d9,#fff3d9)" />
      <ellipse cx="0" cy="-15" rx="17" ry="22" fill="var(--cd9ecc9,#d9ecc9)" />
      <path d="M-60-4C-58 34-30 46 0 46S58 34 60-4C30 8-30 8-60-4z" fill="var(--ca46a3d,#a46a3d)" />
      <path d="M-66 2C-30 14 30 14 66-2M-58 12C-20 26 28 22 60 8M-50 24C-14 38 24 34 52 20M-36 36C-10 44 18 42 38 34M-68-8L-44 14M66-10L40 12M-20 46L-2 30M26 42L12 26" fill="none" stroke="var(--cd9a066,#d9a066)" strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
}

/** Two parents, three eggs, one flowering branch. */
export function Branch({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 300" className={className} aria-hidden="true" overflow="visible">
      <path d="M-40 214C40 232 90 238 170 232 240 226 300 210 400 160" fill="none" stroke="var(--c7a5240,#7a5240)" strokeWidth="11" strokeLinecap="round" />
      <path d="M288 212C304 170 306 120 344 84M66 230C52 180 34 150 30 96M112 236C116 256 130 268 142 276" fill="none" stroke="var(--c7a5240,#7a5240)" strokeWidth="5.5" strokeLinecap="round" />
      <Leaf x={302} y={166} turn={-62} /><Leaf x={306} y={140} turn={58} fill="var(--c83b89f,#83b89f)" /><Leaf x={318} y={112} turn={-48} /><Leaf x={344} y={86} turn={34} size={1.1} />
      <Leaf x={48} y={178} turn={62} fill="var(--c83b89f,#83b89f)" /><Leaf x={40} y={150} turn={-58} /><Leaf x={32} y={118} turn={54} /><Leaf x={30} y={98} turn={-12} size={1.1} fill="var(--c83b89f,#83b89f)" />
      <Leaf x={142} y={274} turn={150} /><Leaf x={126} y={262} turn={-120} size={0.85} fill="var(--c83b89f,#83b89f)" /><Leaf x={10} y={222} turn={200} size={0.9} />
      <Blossom x={336} y={128} /><Blossom x={14} y={146} size={0.9} /><Blossom x={58} y={104} size={0.75} /><Blossom x={318} y={74} size={0.8} /><Blossom x={230} y={236} size={0.85} />
      <g transform="translate(180 194) scale(1.05)"><NestShape /></g>
      <Bird x={82} y={226} size={1.05} body="var(--c2f8f95,#2f8f95)" wing="var(--c1f7377,#1f7377)" />
      <Bird x={278} y={210} size={0.95} flip body="var(--cf0918c,#f0918c)" wing="var(--cd9706d,#d9706d)" />
      <path d="M0 9C-22-6-13-24 0-12 13-24 22-6 0 9z" transform="translate(180 106) scale(1.2)" fill="var(--cd9524f,#d9524f)" />
    </svg>
  );
}

export const LeafMark = ({ className = "", flower = false }: { className?: string; flower?: boolean }) => (
  <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true">{flower ? <Blossom x={0} y={0} /> : <><Leaf x={0} y={16} turn={-28} /><Leaf x={0} y={16} turn={30} size={0.85} fill="var(--c83b89f,#83b89f)" /></>}</svg>
);

export function NestSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill="var(--c1f7377,#1f7377)" />
      <g transform="translate(0 -1) scale(.6)"><NestShape /></g>
    </svg>
  );
}
