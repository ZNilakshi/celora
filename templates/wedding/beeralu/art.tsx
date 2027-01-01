const around = (count: number, half = false) => Array.from({ length: count }, (_, i) => Math.round((((i + (half ? 0.5 : 0)) * 360) / count) * 100) / 100);
const thread = { fill: "none", stroke: "var(--cffffff,#ffffff)", strokeLinecap: "round" } as const;

/** A round piece of beeralu (bobbin) lace. The middle is empty cloth, up to radius 98. */
export function Lace({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-200 -200 400 400" className={className} aria-hidden="true">
      <g {...thread}>
        {around(24).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            {/* Outer scallop, with small loops on its edge. */}
            <circle cy="-172" r="21" strokeWidth="2.6" /><circle cy="-172" r="15.500" strokeWidth="1" /><circle cy="-172" r="6" strokeWidth="2" />
            {[0, 60, 120, 180, 240, 300].map((b) => <path key={b} d="M0-6V-15.500" transform={`translate(0 -172) rotate(${b})`} strokeWidth="1.200" />)}
            {[-50, -25, 0, 25, 50].map((b) => <circle key={b} cy="-23.500" r="2.300" transform={`translate(0 -172) rotate(${b})`} strokeWidth="1" />)}
          </g>
        ))}
        <circle r="151" strokeWidth="3.500" /><circle r="146" strokeWidth="1" />
        {/* The net. */}
        {around(72).map((a) => <path key={a} d="M0-146L7.500-128M0-146L-7.500-128" transform={`rotate(${a})`} strokeWidth="0.900" />)}
        <circle r="128" strokeWidth="1.400" />
      </g>
      {/* Leaves of close thread, in pairs. */}
      {around(36).map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0-103C-6-110-6-119 0-126 6-119 6-110 0-103z" fill="var(--cffffff,#ffffff)" fillOpacity="0.92" />
          <circle cy="-115" cx="10" r="1.800" fill="var(--cffffff,#ffffff)" />
        </g>
      ))}
      <circle r="102" {...thread} strokeWidth="4" /><circle r="97" fill="var(--cfbfdff,#fbfdff)" />
      <circle r="92" fill="none" stroke="var(--c9db6cd,#9db6cd)" strokeWidth="0.900" strokeDasharray="2.500 3" />
    </svg>
  );
}

/** Lace along an edge: scallops side by side. */
export function LaceEdge({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 400 34" preserveAspectRatio="xMidYMin meet" overflow="visible" className={`block h-9 w-full ${flip ? "-scale-y-100" : ""}`} aria-hidden="true">
      <path d="M-1600 1H2000M-1600 6H2000" stroke="var(--cffffff,#ffffff)" strokeWidth="2" />
      <g {...thread}>
        {Array.from({ length: 84 }, (_, i) => (
          <g key={i} transform={`translate(${-1060 + i * 30} 6)`}>
            <path d="M-15 0A15 20 0 0 0 15 0" strokeWidth="2.400" /><path d="M-10 0A10 13 0 0 0 10 0" strokeWidth="1" /><circle cy="5.500" r="3" strokeWidth="1.400" />
            <circle cy="23" r="2" strokeWidth="1" /><circle cx="8" cy="20" r="1.800" strokeWidth="1" /><circle cx="-8" cy="20" r="1.800" strokeWidth="1" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export const LaceSeal = () => (
  <svg viewBox="-50 -50 100 100" aria-hidden="true">
    <circle r="48" fill="var(--c3d6a94,#3d6a94)" />
    <g {...thread}>
      {around(12).map((a) => <g key={a} transform={`rotate(${a})`}><circle cy="-38" r="8" strokeWidth="1.800" /><path d="M0-12C-7-18-7-25 0-30 7-25 7-18 0-12z" fill="var(--cffffff,#ffffff)" stroke="none" /></g>)}
      <circle r="9" strokeWidth="2" />
    </g>
  </svg>
);
