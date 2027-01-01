const BULBS = ["var(--cffd58a,#ffd58a)", "var(--cff9e7a,#ff9e7a)", "var(--cffe9c2,#ffe9c2)"];

function Bulb({ x, y, r, i }: { x: number; y: number; r: number; i: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 2.6} fill="url(#re-glow)" />
      <circle r={r} fill={BULBS[i % 3]} />
    </g>
  );
}

function Glow() {
  return (
    <defs>
      <radialGradient id="re-glow">
        <stop offset="0" stopColor="var(--cffc46b,#ffc46b)" stopOpacity="0.6" />
        <stop offset="1" stopColor="var(--cffc46b,#ffc46b)" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** Points on a hanging wire between two hooks. */
const wire = (x1: number, x2: number, top: number, drop: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    return [x1 + (x2 - x1) * t, top + 4 * drop * t * (1 - t)] as const;
  });

export function Lights({ className = "" }: { className?: string }) {
  const wires = [[-20, 210, 6, 44, 8], [190, 420, 4, 58, 8]] as const;
  return (
    <svg viewBox="0 0 400 90" className={className} aria-hidden="true" overflow="visible">
      <Glow />
      {wires.map(([x1, x2, top, drop, count], w) => (
        <g key={x1}>
          <path d={`M${x1} ${top}Q${(x1 + x2) / 2} ${top + drop * 2} ${x2} ${top}`} fill="none" stroke="var(--ca7758f,#a7758f)" strokeWidth="1.6" />
          {wire(x1, x2, top, drop, count).map(([x, y], i) => <Bulb key={i} x={x} y={y + 6} r={5.5} i={i + w} />)}
        </g>
      ))}
    </svg>
  );
}

function Cake() {
  return (
    <g>
      {[-34, 0, 34].map((x) => (
        <g key={x} transform={`translate(${x} -96)`}>
          <circle cy="-32" r="22" fill="url(#re-glow)" />
          <path d="M0-44C8-34 7-26 0-24-7-26-8-34 0-44z" fill="var(--cffd58a,#ffd58a)" />
          <rect x="-3.5" y="-22" width="7" height="24" rx="2" fill="var(--cffeedd,#ffeedd)" />
        </g>
      ))}
      <rect x="-56" y="-94" width="112" height="42" rx="8" fill="var(--cff9e7a,#ff9e7a)" />
      <path d="M-56-84c9 16 19 16 28 0 9 16 19 16 28 0 9 16 19 16 28 0 9 16 19 16 28 0v-4a8 8 0 0 0-8-8H-48a8 8 0 0 0-8 8z" fill="var(--cffeedd,#ffeedd)" />
      <rect x="-84" y="-52" width="168" height="52" rx="8" fill="var(--cd95f55,#d95f55)" />
      {[-66, -44, -22, 0, 22, 44, 66].map((x) => <circle key={x} cx={x} cy="-24" r="5" fill="var(--cffd58a,#ffd58a)" />)}
      <path d="M-84-44H84" stroke="var(--cffeedd,#ffeedd)" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 12" />
      <path d="M-108 0H108L92 12H-92z" fill="var(--cffbf5e,#ffbf5e)" />
    </g>
  );
}

/** An arch of bulbs. It holds the age and the cake, or a bigger cake alone. */
export function BulbArch({ age, className = "" }: { age?: string; className?: string }) {
  const side = Array.from({ length: 9 }, (_, i) => 356 - i * 24);
  const arc = Array.from({ length: 17 }, (_, i) => (180 + i * 11.25) * (Math.PI / 180));
  const bulbs = [
    ...side.map((y) => [28, y] as const),
    ...arc.map((a) => [160 + 132 * Math.cos(a), 150 + 132 * Math.sin(a)] as const),
    ...side.map((y) => [292, y] as const).reverse(),
  ];
  return (
    <svg viewBox="0 0 320 380" className={className} aria-hidden="true" overflow="visible">
      <Glow />
      <path d="M14 372V150a146 146 0 0 1 292 0V372z" fill="var(--c6b2147,#6b2147)" />
      <path d="M42 372V150a118 118 0 0 1 236 0V372z" fill="var(--c210818,#210818)" />
      {bulbs.map(([x, y], i) => <Bulb key={i} x={Number(x.toFixed(2))} y={Number(y.toFixed(2))} r={6} i={i} />)}
      {age && <text x="160" y="146" textAnchor="middle" dominantBaseline="central" className="font-display" fontSize={age.length > 2 ? 92 : 132} fill="var(--cffbf5e,#ffbf5e)">{age}</text>}
      <g transform={age ? "translate(160 352) scale(.86)" : "translate(160 336) scale(1.02 1.35)"}><Cake /></g>
    </svg>
  );
}

export function CandleSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <Glow />
      <circle r="48" fill="var(--c210818,#210818)" stroke="var(--cffbf5e,#ffbf5e)" strokeWidth="3" />
      <circle cy="-14" r="30" fill="url(#re-glow)" />
      <path d="M0-34C13-19 11-6 0-3-11-6-13-19 0-34z" fill="var(--cffd58a,#ffd58a)" />
      <rect x="-6" y="0" width="12" height="32" rx="3" fill="var(--cff9e7a,#ff9e7a)" />
    </svg>
  );
}
