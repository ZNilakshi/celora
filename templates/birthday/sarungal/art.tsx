type Colours = readonly [string, string, string, string];
const RED: Colours = ["var(--ce4502e,#e4502e)", "var(--cffc93c,#ffc93c)", "var(--cffc93c,#ffc93c)", "var(--ce4502e,#e4502e)"];
const TEAL: Colours = ["var(--c12867f,#12867f)", "var(--cfff4d6,#fff4d6)", "var(--cfff4d6,#fff4d6)", "var(--c12867f,#12867f)"];
const PINK: Colours = ["var(--cf28aa5,#f28aa5)", "var(--c7a3e9d,#7a3e9d)", "var(--c7a3e9d,#7a3e9d)", "var(--cf28aa5,#f28aa5)"];

/** Four panels, two sticks and a tail of bows. */
function Kite({ x, y, size, turn, colours, tail = true, sweep = 0 }: { /** Turns the tail aside, away from the words. */ sweep?: number; x: number; y: number; size: number; turn: number; colours: Colours; tail?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size / 100})`}>
      {tail && (
        <g transform={`rotate(${sweep} 0 80)`}>
          <path d="M0 78C26 104-22 122 4 148 28 172-14 186 2 214" fill="none" stroke="var(--c17324d,#17324d)" strokeWidth="2.4" />
          {[[10, 104, 30], [-4, 134, -20], [14, 164, 24], [0, 194, -14]].map(([bx, by, angle], i) => (
            <path key={by} d="M0 0L-15-9V9zM0 0L15-9V9z" transform={`translate(${bx} ${by}) rotate(${angle})`} fill={colours[i % 2]} stroke="var(--c17324d,#17324d)" strokeWidth="1.2" />
          ))}
        </g>
      )}
      <path d="M0-84V-12H-62z" fill={colours[0]} />
      <path d="M0-84V-12H62z" fill={colours[1]} />
      <path d="M-62-12H0V80z" fill={colours[2]} />
      <path d="M62-12H0V80z" fill={colours[3]} />
      <path d="M0-84V80M-62-12H62" stroke="var(--c17324d,#17324d)" strokeWidth="2" />
      <path d="M0-84L62-12 0 80-62-12z" fill="none" stroke="var(--c17324d,#17324d)" strokeWidth="2.6" strokeLinejoin="round" />
    </g>
  );
}

const Cloud = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <path d="M-46 14C-66 14-66-10-46-10-44-32-12-36-4-18 8-32 36-26 34-6 58-10 60 14 40 14z" transform={`translate(${x} ${y}) scale(${size})`} fill="var(--cffffff,#ffffff)" />
);

/** The biggest kite carries the age when there is one. */
export function KiteSky({ age, className = "" }: { age?: string; className?: string }) {
  return (
    <svg viewBox="0 0 360 330" className={className} aria-hidden="true" overflow="visible">
      <circle cx="46" cy="58" r="26" fill="var(--cffd45c,#ffd45c)" />
      <Cloud x={72} y={92} size={0.9} />
      <Cloud x={318} y={150} size={0.8} />
      <Cloud x={40} y={236} size={0.6} />
      <path d="M176 130C130 220 60 250-20 330" fill="none" stroke="var(--c17324d,#17324d)" strokeOpacity="0.55" strokeWidth="1.4" />
      <Kite x={306} y={58} size={46} turn={26} colours={TEAL} />
      <Kite x={66} y={176} size={42} turn={-20} colours={PINK} />
      <Kite x={186} y={136} size={124} turn={12} colours={RED} sweep={-74} />
      {age && (
        <g transform="translate(188 122)">
          <circle r="43" fill="var(--cffffff,#ffffff)" stroke="var(--c17324d,#17324d)" strokeWidth="3" />
          <text textAnchor="middle" dominantBaseline="central" className="font-display" fontSize={age.length > 2 ? 40 : 56} fill="var(--c17324d,#17324d)">{age}</text>
        </g>
      )}
    </svg>
  );
}

function Palm({ x, y, size, lean }: { x: number; y: number; size: number; lean: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d={`M0 0Q${lean * 0.2}-40 ${lean}-74`} fill="none" stroke="var(--c5b4630,#5b4630)" strokeWidth="6" strokeLinecap="round" />
      <g transform={`translate(${lean} -74)`}>
        {[-160, -120, -75, -30, 10, 45].map((angle) => <path key={angle} d="M0 0C14-12 34-12 46 4 32-2 16 0 0 0z" transform={`rotate(${angle})`} fill="var(--c1f6b45,#1f6b45)" />)}
      </g>
    </g>
  );
}

export function Hills({ className = "" }: { className?: string }) {
  // On wide screens the hills go on to both sides, as mirror images.
  return (
    <svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
      <defs><clipPath id="sr-part"><path d="M-1-20H401V131H-1z" /></clipPath></defs>
      <g id="sr-hills" clipPath="url(#sr-part)">
        <path d="M0 76C70 20 140 30 210 70 280 24 350 28 400 62V130H0z" fill="var(--c8ccf8a,#8ccf8a)" />
        <Palm x={330} y={84} size={0.8} lean={14} />
        <Palm x={356} y={92} size={0.62} lean={-12} />
        <path d="M0 104C90 62 190 78 260 104 320 86 370 88 400 98V130H0z" fill="var(--c4fa866,#4fa866)" />
      </g>
      {[-800, -400, 400, 800].map((x) => <use key={x} href="#sr-hills" transform={x % 800 ? `translate(${x + 400} 0) scale(-1 1)` : `translate(${x} 0)`} />)}
    </svg>
  );
}

export function KiteMark({ className = "", colours = "red" }: { className?: string; colours?: "red" | "teal" | "pink" }) {
  return (
    <svg viewBox="-70 -92 140 180" className={className} aria-hidden="true">
      <Kite x={0} y={0} size={100} turn={0} colours={{ red: RED, teal: TEAL, pink: PINK }[colours]} tail={false} />
    </svg>
  );
}

export function KiteSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill="var(--cffffff,#ffffff)" stroke="var(--c17324d,#17324d)" strokeWidth="3" />
      <Kite x={0} y={1} size={46} turn={14} colours={RED} tail={false} />
    </svg>
  );
}
