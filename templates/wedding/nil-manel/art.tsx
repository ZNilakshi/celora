const PETAL = "M0 0C-13-16-10-46 0-64 10-46 13-16 0 0z";
const BACK = [-74, -50, -25, 0, 25, 50, 74];
const FRONT = [-62, -37, -12, 12, 37, 62];

function LilyShape({ prefix }: { prefix: string }) {
  return (
    <g>
      {BACK.map((angle) => <path key={angle} d={PETAL} transform={`rotate(${angle}) scale(1.08)`} fill={`url(#${prefix}-back)`} />)}
      {FRONT.map((angle) => <path key={angle} d={PETAL} transform={`rotate(${angle}) scale(.86)`} fill={`url(#${prefix}-front)`} stroke="var(--c6f6bd0,#6f6bd0)" strokeWidth="0.6" />)}
      {[-36, -22, -8, 8, 22, 36].map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0 0V-24" stroke="var(--cf6c945,#f6c945)" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      ))}
      {[-52, -18, 18, 52].map((angle) => <path key={angle} d={PETAL} transform={`rotate(${angle}) scale(.6)`} fill={`url(#${prefix}-front)`} stroke="var(--c6f6bd0,#6f6bd0)" strokeWidth="0.7" />)}
    </g>
  );
}

function Gradients({ prefix }: { prefix: string }) {
  return (
    <defs>
      <linearGradient id={`${prefix}-back`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="var(--c8d86e6,#8d86e6)" />
        <stop offset="1" stopColor="var(--c4b52bd,#4b52bd)" />
      </linearGradient>
      <linearGradient id={`${prefix}-front`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="var(--cf3efff,#f3efff)" />
        <stop offset="0.55" stopColor="var(--cb9b2f7,#b9b2f7)" />
        <stop offset="1" stopColor="var(--c7a7be0,#7a7be0)" />
      </linearGradient>
    </defs>
  );
}

function Pad({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1 .3)`}>
      <path d={`M0 0L${r * 0.94} ${-r * 0.34}A${r} ${r} 0 1 0 ${r * 0.94} ${r * 0.34}z`} fill="var(--c1f5a58,#1f5a58)" stroke="var(--c4c9a8b,#4c9a8b)" strokeWidth="1.6" />
      <path d={`M0 0L${-r * 0.8} ${-r * 0.4}M0 0L${-r * 0.85} ${r * 0.35}M0 0L${-r * 0.1} ${-r * 0.9}M0 0L${r * 0.1} ${r * 0.9}`} stroke="var(--c4c9a8b,#4c9a8b)" strokeWidth="1.4" />
    </g>
  );
}

/** The tank at dusk: moon, water line, lilies and their reflections. */
export function Tank({ className = "" }: { className?: string }) {
  const lilies = [
    { x: 250, y: 118, s: 1.25 },
    { x: 92, y: 146, s: 0.9 },
    { x: 344, y: 172, s: 0.62 },
    // Seen only on wide screens, like everything outside 0 to 400.
    { x: -130, y: 158, s: 0.7 },
    { x: 548, y: 134, s: 0.85 },
  ];
  return (
    <svg viewBox="0 0 400 260" className={className} aria-hidden="true" preserveAspectRatio="xMidYMin meet">
      <Gradients prefix="nm" />
      <defs>
        <linearGradient id="nm-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--c6d68b8,#6d68b8)" />
          <stop offset="0.35" stopColor="var(--c343f8a,#343f8a)" />
          <stop offset="1" stopColor="var(--c1b2458,#1b2458)" />
        </linearGradient>
      </defs>
      <rect x="-1600" y="70" width="3600" height="190" fill="url(#nm-water)" />
      {[[60, 92, 90], [220, 86, 60], [300, 104, 80], [20, 128, 60], [150, 196, 110], [270, 226, 90], [40, 220, 70], [-90, 100, 80], [-240, 130, 110], [-60, 210, 60], [-380, 190, 90], [470, 96, 70], [610, 150, 110], [450, 210, 80], [760, 110, 90]].map(([x, y, w]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y}h${w}`} stroke="var(--cc9c3ff,#c9c3ff)" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
      ))}
      <Pad x={176} y={150} r={56} />
      <Pad x={306} y={196} r={66} />
      <Pad x={44} y={184} r={52} />
      <Pad x={384} y={128} r={40} />
      <Pad x={-200} y={186} r={58} />
      <Pad x={-330} y={130} r={42} />
      <Pad x={616} y={184} r={60} />
      <Pad x={740} y={136} r={40} />
      {lilies.map(({ x, y, s }) => (
        <g key={x}>
          <ellipse cx={x} cy={y + 2} rx={70 * s} ry={13 * s} fill="none" stroke="var(--cc9c3ff,#c9c3ff)" strokeOpacity="0.4" />
          <g transform={`translate(${x} ${y + 3}) scale(${s} ${-s * 0.55})`} opacity="0.22"><LilyShape prefix="nm" /></g>
          <g transform={`translate(${x} ${y}) scale(${s})`}><LilyShape prefix="nm" /></g>
        </g>
      ))}
    </svg>
  );
}

export function LilyMark({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg viewBox="-70 -74 140 84" className={className} aria-hidden="true">
      <Gradients prefix={id} />
      <LilyShape prefix={id} />
    </svg>
  );
}

export function LilySeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <Gradients prefix="nm-seal" />
      <circle r="48" fill="var(--c1b2458,#1b2458)" stroke="var(--cb9b2f7,#b9b2f7)" strokeWidth="2" />
      <g transform="translate(0 22) scale(.62)"><LilyShape prefix="nm-seal" /></g>
    </svg>
  );
}
