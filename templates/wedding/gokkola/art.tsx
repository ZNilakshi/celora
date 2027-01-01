const LIGHT = "var(--cf2eda8,#f2eda8)", MID = "var(--cd5d66f,#d5d66f)", DARK = "var(--ca3b044,#a3b044)", FOLD = "var(--c74862c,#74862c)";

/** One folded knot of the chain: four faces of a leaf strip, and the two cut ends that stand out. */
const Knot = ({ y, s }: { y: number; s: number }) => (
  <g transform={`translate(0 ${y}) scale(${s})`}>
    <path d="M-9 0L-21-6-12 6zM9 0L21-6 12 6z" fill={DARK} />
    <path d="M0-13L-12 0H0z" fill={LIGHT} /><path d="M0-13L12 0H0z" fill={MID} /><path d="M0 13L-12 0H0z" fill={MID} /><path d="M0 13L12 0H0z" fill={DARK} />
    <path d="M-12 0H12M0-13V13" stroke={FOLD} strokeWidth="0.7" />
  </g>
);

/** Long thin leaf ends. */
const Fringe = ({ y }: { y: number }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M0 0C-9 14-14 32-13 52-8 34-3 18 0 0z" fill={DARK} /><path d="M0 0C9 14 14 32 13 52 8 34 3 18 0 0z" fill={MID} /><path d="M0 0C-4 20-3 44 0 66 3 44 4 20 0 0z" fill={LIGHT} />
  </g>
);

const STEP = 40;
/** How many knots hang from each string: more at the sides, so that they form a curtain around the names. */
const knots = (i: number) => { const at = ((i % 10) + 10) % 10; return [8, 6, 4, 3, 2, 2, 3, 4, 6, 8][at]; };

/** The curtain: a woven band with chains of folded leaf. Outside 0 to 400 is seen only on wide screens. */
export function Curtain({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMin meet" overflow="visible" className={className} aria-hidden="true">
      <rect x="-1200" y="0" width="2800" height="30" fill={FOLD} />
      {Array.from({ length: 140 }, (_, i) => {
        const x = -1200 + i * 20;
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            <path d="M0 0H10L0 10zM10 0H20V10zM0 20L10 30H0zM20 20V30H10z" fill={MID} /><path d="M10 1L19 15 10 29 1 15z" fill={LIGHT} /><path d="M10 1L19 15H1z" fill={DARK} opacity="0.55" />
          </g>
        );
      })}
      {Array.from({ length: 70 }, (_, n) => {
        const i = n - 30, count = knots(i);
        return (
          <g key={i} transform={`translate(${i * STEP + STEP / 2} 30)`}>
            <path d={`M0 0V${count * 26 + 4}`} stroke={MID} strokeWidth="2" />
            {Array.from({ length: count }, (_, k) => <Knot key={k} y={17 + k * 26} s={0.92} />)}
            <Fringe y={count * 26 + 2} />
          </g>
        );
      })}
    </svg>
  );
}

/** A woven strip between two parts. */
export const Weave = () => (
  <svg viewBox="0 0 400 20" preserveAspectRatio="xMidYMid meet" overflow="visible" className="block h-5 w-full" aria-hidden="true">
    <rect x="-1600" y="0" width="3600" height="20" fill={FOLD} />
    {Array.from({ length: 180 }, (_, i) => <path key={i} d={`M${-1600 + i * 20} 10L${-1590 + i * 20} 0 ${-1580 + i * 20} 10 ${-1590 + i * 20} 20z`} fill={i % 2 ? LIGHT : MID} />)}
  </svg>
);

export const KnotMark = ({ className = "size-full", ground = false }: { className?: string; ground?: boolean }) => (
  <svg viewBox="-25 -25 50 50" className={className} aria-hidden="true">{ground && <circle r="24" fill="var(--c1d4a36,#1d4a36)" stroke={MID} />}<Knot y={0} s={ground ? 0.95 : 1.1} /></svg>
);
