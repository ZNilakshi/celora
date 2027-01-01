const NAVY = "var(--c1b2358,#1b2358)";
const TEAL = "var(--c0f6f70,#0f6f70)";
const GREEN = "var(--c2f9e77,#2f9e77)";
const GOLD = "var(--cffc64a,#ffc64a)";
const CORAL = "var(--cef6a45,#ef6a45)";

/** One tail feather, drawn upwards from the bird. */
function Feather({ length, size, turn, fill }: { length: number; size: number; turn: number; fill: string }) {
  return (
    <g transform={`rotate(${turn})`}>
      <path d={`M0 0V${-length}`} stroke={GREEN} strokeWidth="2" />
      <g transform={`translate(0 ${-length}) scale(${size})`}>
        <path d="M0 26C-22 12-21-20 0-24 21-20 22 12 0 26z" fill={fill} stroke={NAVY} strokeWidth="1.6" />
        <ellipse cy="-3" rx="11.5" ry="13" fill={CORAL} />
        <ellipse cy="-1" rx="7.5" ry="9" fill={GOLD} />
        <circle cy="1" r="4.6" fill={NAVY} />
      </g>
    </g>
  );
}

const spread = (count: number, to: number) => Array.from({ length: count }, (_, i) => -to + (i * 2 * to) / (count - 1));

/** The bird carries the age on its chest when there is one. */
export function Peacock({ age, className = "" }: { age?: string; className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden="true" overflow="visible">
      <g transform="translate(200 236)">
        <path d="M-176 0A176 176 0 0 1 176 0z" fill={TEAL} />
        {spread(13, 90).map((turn) => <Feather key={turn} turn={turn} length={172} size={1} fill={GREEN} />)}
        {spread(10, 78).map((turn) => <Feather key={turn} turn={turn} length={128} size={0.86} fill="var(--c8fd0a5,#8fd0a5)" />)}
        {spread(7, 66).map((turn) => <Feather key={turn} turn={turn} length={90} size={0.7} fill={GREEN} />)}
        {/* legs, body, head */}
        <path d="M-14 44V62M-24 62H-6M14 44V62M6 62H24" fill="none" stroke={CORAL} strokeWidth="4" strokeLinecap="round" />
        <path d="M0-92C-20-92-24-72-18-58-14-42-46-28-46 8-46 36-24 50 0 50S46 36 46 8C46-28 14-42 18-58 24-72 20-92 0-92z" fill="var(--c2744a6,#2744a6)" stroke={NAVY} strokeWidth="2.4" />
        {[-26, 0, 26].map((turn) => <g key={turn} transform={`translate(0 -90) rotate(${turn})`}><path d="M0 0V-19" stroke={NAVY} strokeWidth="2" /><circle cy="-22" r="4.6" fill={GOLD} stroke={NAVY} strokeWidth="1.6" /></g>)}
        <ellipse cx="-9" cy="-73" rx="5.5" ry="6.5" fill="#fff" /><ellipse cx="9" cy="-73" rx="5.5" ry="6.5" fill="#fff" />
        <circle cx="-8" cy="-72" r="3" fill={NAVY} /><circle cx="8" cy="-72" r="3" fill={NAVY} />
        <path d="M-6-64H6L0-54z" fill={GOLD} stroke={NAVY} strokeWidth="1.4" strokeLinejoin="round" />
        {age
          ? <text y="12" textAnchor="middle" dominantBaseline="central" className="font-display" fontSize={age.length > 2 ? 36 : 52} fill={GOLD}>{age}</text>
          : <path d="M-24 0Q0 18 24 0M-28 14Q0 34 28 14M-18-14Q0 0 18-14" fill="none" stroke="var(--c6f8be0,#6f8be0)" strokeWidth="3" strokeLinecap="round" />}
      </g>
    </svg>
  );
}

/** A border of small feathers. */
export function FeatherRow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 44" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => <g key={i} transform={`translate(${i * 33 + 2} 22)`}><Feather turn={0} length={0} size={0.72} fill={i % 2 ? "var(--c8fd0a5,#8fd0a5)" : GREEN} /></g>)}
    </svg>
  );
}

export const FeatherMark = ({ className = "" }: { className?: string }) => <svg viewBox="-24 -28 48 58" className={className} aria-hidden="true"><Feather turn={0} length={0} size={1} fill={GREEN} /></svg>;

export function FeatherSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill={TEAL} />
      <Feather turn={0} length={0} size={1.35} fill="var(--c8fd0a5,#8fd0a5)" />
    </svg>
  );
}
