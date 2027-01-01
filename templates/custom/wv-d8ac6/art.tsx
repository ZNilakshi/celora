/** Shapes are defined once per page, then reused with <Flower>, <Leaf> and <Spray>. */
export function AraliyaShapes() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <radialGradient id="ar-petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50">
          <stop offset="0.06" stopColor="var(--cee9f27,#ee9f27)" />
          <stop offset="0.34" stopColor="var(--cfbdc7d,#fbdc7d)" />
          <stop offset="0.6" stopColor="var(--cfffaf0,#fffaf0)" />
          <stop offset="1" stopColor="var(--cffffff,#ffffff)" />
        </radialGradient>
        <linearGradient id="ar-leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--c3f7a4f,#3f7a4f)" />
          <stop offset="1" stopColor="var(--c235338,#235338)" />
        </linearGradient>
        <symbol id="ar-flower" viewBox="-54 -54 108 108" overflow="visible">
          {[0, 72, 144, 216, 288].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M0 0C-16-10-27-36-9-50 9-56 25-34 13-14 9-7 4-3 0 0z" fill="url(#ar-petal)" stroke="var(--ce7a9bd,#e7a9bd)" strokeWidth="0.9" />
              <path d="M-9-50C9-56 25-34 13-14" fill="none" stroke="var(--ce08ba9,#e08ba9)" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          ))}
        </symbol>
        <symbol id="ar-leaf-shape" viewBox="-24 -120 48 124" overflow="visible">
          <path d="M0 0C-26-32-24-84 0-118 24-84 26-32 0 0z" fill="url(#ar-leaf)" />
          <path d="M0 2V-112M0-24l-14-10M0-24l14-10M0-46l-16-11M0-46l16-11M0-68l-14-11M0-68l14-11M0-88l-9-8M0-88l9-8" stroke="var(--c8fbd92,#8fbd92)" strokeWidth="1.1" fill="none" />
        </symbol>
      </defs>
    </svg>
  );
}

const Flower = ({ x, y, size, turn = 0 }: { x: number; y: number; size: number; turn?: number }) => (
  <use href="#ar-flower" x={-size / 2} y={-size / 2} width={size} height={size} transform={`translate(${x} ${y}) rotate(${turn})`} />
);
const Leaf = ({ x, y, turn, length }: { x: number; y: number; turn: number; length: number }) => (
  <use href="#ar-leaf-shape" x={-length * 0.194} y={-length * 0.968} width={length * 0.387} height={length} transform={`translate(${x} ${y}) rotate(${turn})`} />
);

export function Spray({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 300" className={className} aria-hidden="true" overflow="visible">
      <Leaf x={230} y={110} turn={-100} length={210} />
      <Leaf x={240} y={120} turn={-140} length={190} />
      <Leaf x={270} y={130} turn={-172} length={175} />
      <Leaf x={250} y={90} turn={-66} length={170} />
      <Leaf x={300} y={130} turn={150} length={160} />
      <Flower x={258} y={104} size={150} turn={12} />
      <Flower x={160} y={74} size={104} turn={-24} />
      <Flower x={318} y={204} size={112} turn={40} />
      <Flower x={196} y={176} size={84} turn={60} />
      <Flower x={334} y={40} size={110} turn={-10} />
    </svg>
  );
}

export function FallenFlowers({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 90" className={className} aria-hidden="true" overflow="visible">
      <Leaf x={70} y={62} turn={78} length={110} />
      <Flower x={52} y={48} size={76} turn={20} />
      <Flower x={196} y={62} size={46} turn={-30} />
      <Flower x={276} y={34} size={60} turn={50} />
    </svg>
  );
}

export function FlowerMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-54 -54 108 108" className={className} aria-hidden="true">
      <Flower x={0} y={0} size={104} />
    </svg>
  );
}
