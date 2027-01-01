/** The edge of a wave across the whole width. Outside 0 to 400 is seen only on wide screens. */
function edge(y: number, height: number, shift: number) {
  const points: string[] = [];
  for (let x = -1200; x <= 1600; x += 20) {
    const at = y + Math.sin((x + shift) / 74) * height + Math.sin((x + shift * 2.3) / 31) * height * 0.35 + Math.sin((x - shift) / 190) * height * 0.9;
    points.push(`${x} ${Math.round(at * 10) / 10}`);
  }
  return points.join("L");
}
const area = (line: string) => `M-1200-40L${line}L1600-40z`;
const SHORE = edge(318, 15, 40), WET = edge(338, 16, 52);
const WAVES = [edge(296, 13, 20), edge(252, 12, 130), edge(200, 10, 300), edge(146, 8, 70), edge(96, 6, 210)];
const SAND = Array.from({ length: 90 }, (_, i) => ({ x: ((i * 173) % 2400) - 1000, y: 365 + ((i * 61) % 75), r: 0.6 + (i % 4) * 0.3 }));

/** Sea and sand, seen from above, with an oruwa on the water. */
export function Beach({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 440" preserveAspectRatio="xMidYMax meet" overflow="visible" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mu-sea" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="330">
          <stop offset="0" stopColor="var(--c0f6873,#0f6873)" /><stop offset="0.45" stopColor="var(--c2b9ca3,#2b9ca3)" /><stop offset="0.8" stopColor="var(--c79cfca,#79cfca)" /><stop offset="1" stopColor="var(--cc3ebe2,#c3ebe2)" />
        </linearGradient>
      </defs>
      <rect x="-1200" y="-600" width="2800" height="600" fill="var(--c0f6873,#0f6873)" />
      <path d={area(WET)} fill="var(--cdfc697,#dfc697)" />
      <path d={area(SHORE)} fill="url(#mu-sea)" />
      <path d={`M${SHORE}`} fill="none" stroke="var(--cffffff,#ffffff)" strokeWidth="9" strokeLinejoin="round" />
      <path d={`M${WAVES[0]}`} fill="none" stroke="var(--cffffff,#ffffff)" strokeOpacity="0.75" strokeWidth="5" strokeDasharray="90 14 40 9 130 20" strokeLinecap="round" />
      <path d={`M${WAVES[1]}`} fill="none" stroke="var(--cffffff,#ffffff)" strokeOpacity="0.6" strokeWidth="4" strokeDasharray="120 40 60 26" strokeLinecap="round" />
      <path d={`M${WAVES[2]}`} fill="none" stroke="var(--cffffff,#ffffff)" strokeOpacity="0.4" strokeWidth="3" strokeDasharray="70 60 110 44" strokeLinecap="round" />
      <path d={`M${WAVES[3]}`} fill="none" stroke="var(--cffffff,#ffffff)" strokeOpacity="0.28" strokeWidth="2.5" strokeDasharray="50 70 90 60" strokeLinecap="round" />
      <path d={`M${WAVES[4]}`} fill="none" stroke="var(--cffffff,#ffffff)" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="40 90" strokeLinecap="round" />
      <g fill="var(--cc9a766,#c9a766)">{SAND.map(({ x, y, r }, i) => <circle key={i} cx={x} cy={y} r={r} opacity="0.6" />)}</g>
      {/* The boat: a narrow hull, two poles and the float beside it. */}
      <g transform="translate(270 118) rotate(-34)">
        <path d="M-58 8Q0 22 62 8 0 2-58 8z" fill="var(--c0b4d57,#0b4d57)" opacity="0.35" transform="translate(6 12)" />
        <path d="M-26 0Q-30-24-28-38M24 0Q20-24 22-38" fill="none" stroke="var(--c5b3c1d,#5b3c1d)" strokeWidth="2.6" />
        <path d="M-46-38Q0-43 42-38 0-34-46-38z" fill="var(--c7a5228,#7a5228)" />
        <path d="M-60 0Q0-11 62 0 0 11-60 0z" fill="var(--cf6ead0,#f6ead0)" stroke="var(--c5b3c1d,#5b3c1d)" strokeWidth="2" /><path d="M-44 0Q0-5 46 0 0 5-44 0z" fill="var(--c8a5f2e,#8a5f2e)" />
        <path d="M-6-3L30-30Q34 4 4 4z" fill="var(--cfffaf0,#fffaf0)" opacity="0.96" />
      </g>
    </svg>
  );
}

/** One wave, between two parts. */
export const WaveLine = () => (
  <svg viewBox="0 0 400 40" preserveAspectRatio="xMidYMid slice" className="h-10 w-full" aria-hidden="true">
    <path d={`M${edge(14, 5, 40)}`} fill="none" stroke="var(--c2b9ca3,#2b9ca3)" strokeWidth="2.5" /><path d={`M${edge(25, 5, 90)}`} fill="none" stroke="var(--c79cfca,#79cfca)" strokeWidth="2.5" />
  </svg>
);

export const ShellSeal = () => (
  <svg viewBox="-50 -50 100 100" aria-hidden="true">
    <circle r="48" fill="var(--c0f6873,#0f6873)" stroke="var(--cf4e7cd,#f4e7cd)" strokeWidth="2" />
    <path d="M0 27C-9 27-10 21-8 18-27 12-33-5-26-15-20-24-8-28 0-28S20-24 26-15C33-5 27 12 8 18 10 21 9 27 0 27z" fill="var(--cf8ecd3,#f8ecd3)" />
    <path d="M0 17V-27M-4 17L-15-24M4 17L15-24M-7 16L-25-15M7 16L25-15" stroke="var(--cc9a766,#c9a766)" strokeWidth="1.8" fill="none" />
  </svg>
);
