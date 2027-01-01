/** Always the same "random" numbers, so the server and the browser draw the same sky. */
function numbers(seed: number) {
  let now = seed;
  return () => (now = (now * 16807) % 2147483647) / 2147483647;
}
const next = numbers(20271);
const round = (value: number) => Math.round(value * 10) / 10;
const STARS = Array.from({ length: 210 }, () => ({ x: round(next() * 1600 - 600), y: round(next() ** 1.25 * 800), r: round(0.5 + next() ** 5 * 1.9), dim: round(0.35 + next() * 0.65) }));

/** Points of a ring. Every second one is a large star. */
const ring = (cx: number, cy: number, r: number, count: number, start: number) =>
  Array.from({ length: count }, (_, i) => {
    const angle = start + (i * 2 * Math.PI) / count;
    return { x: round(cx + Math.cos(angle) * r), y: round(cy + Math.sin(angle) * r), big: i % 2 === 0 };
  });
const RINGS = [ring(162, 205, 78, 12, 0.2), ring(238, 205, 78, 12, 0.45)];
/** A star with four long points. */
const Spark = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <path transform={`translate(${x} ${y}) scale(${size})`} d="M0-10Q.8-.8 10 0 .8.8 0 10-.8.8-10 0-.8-.8 0-10z" />
);

/** The night sky. Two rings of gold stars cross each other, like a constellation. */
export function Sky({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMin slice" overflow="visible" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="mn-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--cfbeab8,#fbeab8)" />
          <stop offset="0.5" stopColor="var(--cd3ad58,#d3ad58)" />
          <stop offset="1" stopColor="var(--cf6dd9a,#f6dd9a)" />
        </linearGradient>
        <radialGradient id="mn-glow"><stop offset="0" stopColor="var(--c5a6fae,#5a6fae)" stopOpacity="0.5" /><stop offset="1" stopColor="var(--c5a6fae,#5a6fae)" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="200" cy="205" rx="330" ry="230" fill="url(#mn-glow)" />
      <ellipse cx="-60" cy="560" rx="380" ry="120" transform="rotate(-28 -60 560)" fill="url(#mn-glow)" opacity="0.6" />
      <g fill="var(--cfffaf0,#fffaf0)">{STARS.map(({ x, y, r, dim }, i) => <circle key={i} cx={x} cy={y} r={r} opacity={dim} />)}</g>
      <g fill="none" stroke="url(#mn-gold)">
        <circle cx="162" cy="205" r="78" strokeWidth="2.6" />
        <circle cx="238" cy="205" r="78" strokeWidth="2.6" />
        <circle cx="162" cy="205" r="71" strokeWidth="0.7" />
        <circle cx="238" cy="205" r="71" strokeWidth="0.7" />
      </g>
      <g fill="var(--cfdf0c8,#fdf0c8)">{RINGS.flat().map(({ x, y, big }, i) => <Spark key={i} x={x} y={y} size={big ? 0.95 : 0.45} />)}</g>
      <g fill="var(--cfffaf0,#fffaf0)"><Spark x={56} y={92} size={0.9} /><Spark x={340} y={74} size={1.2} /><Spark x={366} y={352} size={0.8} /><Spark x={34} y={338} size={1} /></g>
    </svg>
  );
}

export function RingsSeal({ className = "size-full" }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <circle r="48" fill="var(--c101b38,#101b38)" stroke="var(--ce3c67f,#e3c67f)" strokeWidth="2" />
      <g fill="none" stroke="var(--ce3c67f,#e3c67f)" strokeWidth="3"><circle cx="-10" r="19" /><circle cx="10" r="19" /></g>
      <g fill="var(--cfdf0c8,#fdf0c8)"><Spark x={0} y={-17} size={0.8} /><Spark x={0} y={17} size={0.8} /></g>
    </svg>
  );
}
