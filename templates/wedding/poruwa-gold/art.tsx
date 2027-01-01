const round = (n: number) => Math.round(n * 10) / 10;
const onArch = (degrees: number, rx: number, ry: number, cx = 200, cy = 200) => {
  const a = (degrees * Math.PI) / 180;
  return [round(cx - rx * Math.cos(a)), round(cy - ry * Math.sin(a))] as const;
};

const FOILS = 7;
const cusps = Array.from({ length: FOILS + 1 }, (_, i) => onArch((180 / FOILS) * i, 118, 122));
const foilPath = cusps.slice(1).map(([x, y]) => `A 31 31 0 0 1 ${x} ${y}`).join(" ");
const outerPetals = Array.from({ length: 19 }, (_, i) => 5 + i * (170 / 18));
const STRANDS = [70, 46, 30, 30, 46, 70];

function Pillar({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y="212" width="30" height="288" fill="url(#pg-gold)" />
      <rect x="5" y="240" width="20" height="232" fill="var(--c6d1a2b,#6d1a2b)" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M15 ${244 + i * 23} l7 11 l-7 11 l-7 -11z`} fill="var(--ce9cd86,#e9cd86)" />
      ))}
      <path d="M-7 200h44l-5 14h-34zM-5 500h40v-10h-40zM-2 484h34v-6h-34z" fill="url(#pg-gold)" />
      <path d="M-2 226h34M-2 233h34" stroke="var(--c7b5716,#7b5716)" strokeWidth="1.5" />
    </g>
  );
}

/** Pun kalasa: the pot of plenty with coconut flowers. */
function PunKalasa({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {[-46, -28, -10, 10, 28, 46].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 0 452)`}>
          <path d="M0 452V396" stroke="var(--cd9b566,#d9b566)" strokeWidth="1.6" />
          {[396, 404, 412, 420, 428].map((y, i) => (
            <g key={y} fill="var(--cfbeecb,#fbeecb)">
              <circle cx={-2.6 - i * 0.4} cy={y} r="2.5" />
              <circle cx={2.6 + i * 0.4} cy={y + 3} r="2.5" />
            </g>
          ))}
        </g>
      ))}
      <path d="M-9 452h18l-3 8c17 4 20 27 4 38h-20c-16-11-13-34 4-38z" fill="url(#pg-gold)" />
      <path d="M-17 476c11 6 23 6 34 0" stroke="var(--c7b5716,#7b5716)" strokeWidth="1.5" fill="none" />
    </g>
  );
}

export function Poruwa() {
  return (
    <svg viewBox="0 0 400 560" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="pg-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--cf1d898,#f1d898)" />
          <stop offset="0.5" stopColor="var(--cc79c45,#c79c45)" />
          <stop offset="1" stopColor="var(--ca47a2b,#a47a2b)" />
        </linearGradient>
        <radialGradient id="pg-glow" cx="0.5" cy="0.35" r="0.6">
          <stop offset="0" stopColor="var(--c8d2a3d,#8d2a3d)" />
          <stop offset="1" stopColor="var(--c8d2a3d,#8d2a3d)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="60" y="80" width="280" height="420" fill="url(#pg-glow)" />
      {outerPetals.map((angle) => {
        const [x, y] = onArch(angle, 158, 160);
        return <path key={angle} transform={`translate(${x} ${y}) rotate(${round(angle - 90)})`} d="M-12 4C-13-10-6-17 0-24 6-17 13-10 12 4z" fill="var(--c6d1a2b,#6d1a2b)" stroke="url(#pg-gold)" strokeWidth="2.2" />;
      })}
      <path fillRule="evenodd" d={`M40 202A160 162 0 0 1 360 202H${cusps[FOILS][0]} V200 ${[...cusps].reverse().slice(1).map(([x, y]) => `A 31 31 0 0 0 ${x} ${y}`).join(" ")} V202z`} fill="url(#pg-gold)" />
      <path d={`M${cusps[0].join(" ")} ${foilPath}`} fill="none" stroke="var(--c7b5716,#7b5716)" strokeWidth="2" />
      <path d="M50 200A150 151 0 0 1 350 200" fill="none" stroke="var(--c7b5716,#7b5716)" strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
      <path d="M190 40h20l-4-9c9-5 8-15-2-19l-4-12-4 12c-10 4-11 14-2 19z" fill="url(#pg-gold)" />
      {cusps.slice(1, -1).map(([x, y], i) => (
        <g key={x} fill="var(--cfff6e0,#fff6e0)">
          {Array.from({ length: Math.round(STRANDS[i] / 7) }, (_, bead) => (
            <circle key={bead} cx={x} cy={round(y + 6 + bead * 7)} r="2.4" />
          ))}
          <path d={`M${x} ${round(y + 4 + STRANDS[i])}c-6 7-5 12 0 16c5-4 6-9 0-16z`} fill="var(--ce9cd86,#e9cd86)" />
        </g>
      ))}
      <Pillar x={48} />
      <Pillar x={322} />
      <PunKalasa x={24} />
      <PunKalasa x={376} />
      {[0, 1, 2].map((step) => (
        <g key={step}>
          <rect x={34 - step * 16} y={500 + step * 20} width={332 + step * 32} height="20" fill={step % 2 ? "var(--c6d1a2b,#6d1a2b)" : "url(#pg-gold)"} />
          <path d={`M${34 - step * 16} ${500 + step * 20}h${332 + step * 32}`} stroke="var(--cf1d898,#f1d898)" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

/** A row of lotus petals, as carved around Kandyan drip ledges. */
export function PetalBorder({ id }: { id: string }) {
  return (
    <svg className="block h-7 w-full" aria-hidden="true">
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="3" fill="var(--cc79c45,#c79c45)" />
          <path d="M1 4C0 16 8 21 14 27 20 21 28 16 27 4z" fill="var(--c6d1a2b,#6d1a2b)" stroke="var(--cc79c45,#c79c45)" strokeWidth="1.5" />
          <path d="M8 4c0 7 3 11 6 14 3-3 6-7 6-14z" fill="var(--cd9b566,#d9b566)" />
        </pattern>
      </defs>
      <rect width="100%" height="28" fill={`url(#${id})`} />
    </svg>
  );
}

export function LampSeal() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <circle cx="30" cy="30" r="29" fill="var(--cc79c45,#c79c45)" />
      <circle cx="30" cy="30" r="24" fill="none" stroke="var(--c6b4a10,#6b4a10)" strokeWidth="1.5" strokeDasharray="1 4" strokeLinecap="round" />
      <path d="M30 12c5 6 5 10 0 14-5-4-5-8 0-14zM14 28h32c-1 7-7 10-14 10v6h7v4H21v-4h7v-6c-7 0-13-3-14-10z" fill="var(--c5a1322,#5a1322)" />
    </svg>
  );
}
