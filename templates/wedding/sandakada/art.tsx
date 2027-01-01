import type { ReactNode } from "react";

const around = (count: number, from = 0, to = 180) => Array.from({ length: count }, (_, i) => Math.round((from + ((i + 0.5) * (to - from)) / count) * 100) / 100);
/** Puts a shape on a circle with its top towards the middle, as on a real moonstone at the foot of the steps. */
const At = ({ angle, r, children }: { angle: number; r: number; children: ReactNode }) => <g transform={`rotate(${angle - 90}) translate(0 ${r})`}>{children}</g>;

const GOOSE = "M-11 1C-9 8 4 9 8 3 10 0 8-3 9-7 10-10 13-9 14-8 13-12 8-13 6-9 5-6 6-3 3-2-1-1-6-3-11 1z";
const Band = ({ r, fill, line = "var(--c8a6a3c,#8a6a3c)" }: { r: number; fill: string; line?: string }) => <circle r={r} fill={fill} stroke={line} strokeWidth="1.4" />;

/** The lower half of a sandakada pahana: flames, geese, a winding stem, petals, and half a lotus in the middle. Radius 200. */
export function Moonstone({ className = "", id = "sk" }: { className?: string; id?: string }) {
  return (
    <svg viewBox="-204 0 408 206" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-stone`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="200"><stop offset="0" stopColor="var(--cf6ead0,#f6ead0)" /><stop offset="1" stopColor="var(--cc9ad7c,#c9ad7c)" /></radialGradient>
        <radialGradient id={`${id}-dark`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="200"><stop offset="0.5" stopColor="var(--c7c5a2c,#7c5a2c)" /><stop offset="1" stopColor="var(--c5d4220,#5d4220)" /></radialGradient>
        <clipPath id={`${id}-half`}><rect x="-204" y="0" width="408" height="206" /></clipPath>
      </defs>
      <g clipPath={`url(#${id}-half)`}>
        <Band r={200} fill={`url(#${id}-dark)`} />
        {around(40).map((angle) => (
          <At key={angle} angle={angle} r={178}>
            <path d="M-7 0C-8 8-3 10-4 15-1 13-1 17 2 20 1 14 8 11 7 0z" fill="var(--cecc873,#ecc873)" /><path d="M-2.5 1C-3 6 0 7 0 11 3 7 3 5 2.500 1z" fill="var(--c8f6526,#8f6526)" />
          </At>
        ))}
        <Band r={177} fill={`url(#${id}-stone)`} />
        <Band r={173} fill={`url(#${id}-stone)`} />
        {around(17).map((angle) => <At key={angle} angle={angle} r={158}><path d={GOOSE} fill="var(--c6d4d22,#6d4d22)" /><path d="M-7 2.500Q-1 6 4 2" fill="none" stroke="var(--cf0dcae,#f0dcae)" strokeWidth="1.1" /></At>)}
        <Band r={142} fill={`url(#${id}-dark)`} />
        {around(15).map((angle, i) => (
          <At key={angle} angle={angle} r={125}>
            <g transform={i % 2 ? "scale(1 -1)" : undefined} fill="none" stroke="var(--cecc873,#ecc873)" strokeWidth="2" strokeLinecap="round">
              <path d="M-13 9C-12-8 10-12 10 0 10 8-2 8-2 1-2-3 4-3 4 0" /><path d="M10 0C12 5 13 7 13 9" /><path d="M-9-2C-14-4-14-9-11-11-8-9-7-5-9-2z" fill="var(--cecc873,#ecc873)" strokeWidth="0.5" />
            </g>
          </At>
        ))}
        <Band r={108} fill={`url(#${id}-stone)`} />
        {around(17).map((angle) => (
          <At key={angle} angle={angle} r={74}>
            <path d="M-7.500 0C-11 14-6 25 0 31 6 25 11 14 7.500 0z" fill="var(--cb98a41,#b98a41)" stroke="var(--c6d4d22,#6d4d22)" strokeWidth="1.200" /><path d="M-3.500 2C-6 12-3 20 0 24 3 20 6 12 3.500 2z" fill="var(--cf3dda6,#f3dda6)" />
          </At>
        ))}
        <Band r={72} fill={`url(#${id}-dark)`} />
        {around(9).map((angle) => <At key={`b${angle}`} angle={angle} r={30}><path d="M-9 0C-14 16-7 30 0 38 7 30 14 16 9 0z" fill="var(--cd9ac58,#d9ac58)" stroke="var(--c5d4220,#5d4220)" strokeWidth="1.200" /><path d="M0 4V30" stroke="var(--c8f6526,#8f6526)" strokeWidth="1" /></At>)}
        {around(6).map((angle) => <At key={`f${angle}`} angle={angle} r={10}><path d="M-8 0C-11 14-6 24 0 30 6 24 11 14 8 0z" fill="var(--cf6e3b2,#f6e3b2)" stroke="var(--c8a6a3c,#8a6a3c)" strokeWidth="1.200" /></At>)}
        <Band r={15} fill="var(--cb98a41,#b98a41)" />
        {around(5).map((angle) => <At key={`d${angle}`} angle={angle} r={9}><circle r="1.700" fill="var(--cfbeecb,#fbeecb)" /></At>)}
      </g>
    </svg>
  );
}

/** A whole circle of the same petals. */
export function StoneFlower({ className = "", seal = false }: { className?: string; seal?: boolean }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      {seal && <circle r="48" fill="var(--c5d4220,#5d4220)" stroke="var(--cecc873,#ecc873)" strokeWidth="2.500" />}
      {around(12, 0, 360).map((angle) => <At key={angle} angle={angle} r={12}><path d="M-5 0C-8 10-4 20 0 26 4 20 8 10 5 0z" fill="var(--cd9ac58,#d9ac58)" stroke="var(--c5d4220,#5d4220)" strokeWidth="1.200" /></At>)}
      <circle r="13" fill="var(--cf6e3b2,#f6e3b2)" stroke="var(--c5d4220,#5d4220)" strokeWidth="1.500" /><circle r="5" fill="var(--cb98a41,#b98a41)" />
    </svg>
  );
}
