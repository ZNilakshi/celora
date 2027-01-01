const DEEP = "var(--c17382c,#17382c)";

/** Rows of tea bushes follow the hill, one below the other. */
const Rows = ({ d, count, gap, stroke }: { d: string; count: number; gap: number; stroke: string }) =>
  Array.from({ length: count }, (_, i) => <path key={i} d={d} transform={`translate(0 ${(i + 1) * gap})`} fill="none" stroke={stroke} strokeWidth="5" strokeDasharray="13 3" strokeLinecap="round" />);

function Tree({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill={DEEP}>
      <path d="M-1.6 0V-46H1.6V0z" />
      <ellipse cy="-52" rx="13" ry="9" /><ellipse cx="-9" cy="-40" rx="10" ry="6" /><ellipse cx="10" cy="-36" rx="9" ry="5.5" />
    </g>
  );
}

/** Misty hills, a tea factory and the morning sun. On wide screens the hills go on to both sides, as mirror images. */
export function TeaHills({ className = "" }: { className?: string }) {
  const middle = "M-10 176C50 130 110 128 170 160 230 190 300 150 410 118";
  const front = "M-10 246C70 196 150 206 220 236 290 264 350 232 410 206";
  return (
    <svg viewBox="0 0 400 340" preserveAspectRatio="xMidYMax meet" overflow="visible" className={className} aria-hidden="true">
      <defs>
        <clipPath id="kk-middle"><path d={`${middle}V340H-10z`} /></clipPath>
        <clipPath id="kk-front"><path d={`${front}V340H-10z`} /></clipPath>
        <clipPath id="kk-part"><path d="M-1 0H401V340H-1z" /></clipPath>
        <g id="kk-hills" clipPath="url(#kk-part)">
          <path d="M-10 118C40 62 74 50 112 84 146 40 178 28 220 76 262 104 310 60 410 96V340H-10z" fill="var(--cc9d8bd,#c9d8bd)" />
          <path d="M-10 150C50 104 96 104 150 128 220 92 270 116 320 110 360 104 390 112 410 122V340H-10z" fill="var(--c9dbd92,#9dbd92)" />
          <path d={`${middle}V340H-10z`} fill="var(--c5f9562,#5f9562)" />
          <g clipPath="url(#kk-middle)"><Rows d={middle} count={9} gap={12} stroke="var(--c4c8353,#4c8353)" /></g>
          <path d={`${front}V340H-10z`} fill="var(--c2f6a45,#2f6a45)" />
          <g clipPath="url(#kk-front)"><Rows d={front} count={10} gap={15} stroke="var(--c225538,#225538)" /></g>
        </g>
      </defs>
      <circle cx="286" cy="74" r="40" fill="var(--cf59a4b,#f59a4b)" />
      {[-1200, -800, -400, 0, 400, 800, 1200].map((x) => <use key={x} href="#kk-hills" transform={x % 800 ? `translate(${x + 400} 0) scale(-1 1)` : `translate(${x} 0)`} />)}
      {/* tea factory */}
      <g transform="translate(64 96)">
        <path d="M0 48V14H96V48z" fill="var(--cfffaf0,#fffaf0)" />
        <path d="M-5 14L8 0H88L101 14z" fill="var(--ca84a1c,#a84a1c)" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <g key={i} fill={DEEP}><rect x={6 + i * 12.5} y="19" width="8" height="8" /><rect x={6 + i * 12.5} y="32" width="8" height="8" /></g>)}
      </g>
      <Tree x={196} y={176} size={0.8} /><Tree x={344} y={146} size={0.95} /><Tree x={368} y={138} size={0.7} />
      <Tree x={40} y={232} size={1.25} />
    </svg>
  );
}

const LEAF = "M0 0C-15-9-16-30 0-44 16-30 15-9 0 0z";

/** Two leaves and a bud. */
export const TeaLeaf = ({ className = "", fill = "var(--c2f6a45,#2f6a45)" }: { className?: string; fill?: string }) => (
  <svg viewBox="-38 -48 76 62" className={className} aria-hidden="true">
    <path d={LEAF} transform="rotate(-56)" fill={fill} /><path d={LEAF} transform="rotate(56)" fill={fill} />
    <path d={LEAF} transform="scale(.62 1)" fill="var(--c8dbb6c,#8dbb6c)" /><path d="M0 0V13" stroke={fill} strokeWidth="4" strokeLinecap="round" />
  </svg>
);

export function LeafSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill="var(--cfbeacb,#fbeacb)" />
      <g transform="translate(0 20)"><path d={LEAF} transform="rotate(-56)" fill="var(--c2f6a45,#2f6a45)" /><path d={LEAF} transform="rotate(56)" fill="var(--c2f6a45,#2f6a45)" /><path d={LEAF} transform="scale(.62 1.1)" fill="var(--c7aa95a,#7aa95a)" /></g>
    </svg>
  );
}
