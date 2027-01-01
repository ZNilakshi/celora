const HEART = "M0 30C-44 4-34-34-10-32-3-31 0-25 0-22 0-25 3-31 10-32 34-34 44 4 0 30z";

export function Elephant({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 330" className={className} aria-hidden="true" overflow="visible">
      <ellipse cx="186" cy="312" rx="130" ry="11" fill="var(--ce9cf94,#e9cf94)" />
      {/* balloon */}
      <path d="M72 176C80 140 64 124 74 96" fill="none" stroke="var(--c2f3e4e,#2f3e4e)" strokeWidth="2" />
      <path d={HEART} transform="translate(74 62) scale(1.35)" fill="var(--ce2684c,#e2684c)" />
      <path d="M50 44c2-9 8-13 14-13" fill="none" stroke="var(--cffd9cd,#ffd9cd)" strokeWidth="5" strokeLinecap="round" />
      {/* tail and far legs */}
      <path d="M290 214C312 220 316 240 308 256" fill="none" stroke="var(--c7690a3,#7690a3)" strokeWidth="7" strokeLinecap="round" />
      <path d="M308 252l-7 17 16-3z" fill="var(--c5d7587,#5d7587)" />
      <rect x="168" y="240" width="36" height="70" rx="15" fill="var(--c7690a3,#7690a3)" />
      <rect x="240" y="240" width="36" height="70" rx="15" fill="var(--c7690a3,#7690a3)" />
      {/* body and near legs */}
      <path d="M150 232C150 168 190 146 226 148 276 150 298 186 296 230 294 268 276 280 226 280 172 280 150 268 150 232z" fill="var(--c93abbc,#93abbc)" />
      <rect x="194" y="244" width="40" height="68" rx="16" fill="var(--c93abbc,#93abbc)" />
      <rect x="252" y="240" width="40" height="72" rx="16" fill="var(--c93abbc,#93abbc)" />
      {[200, 211, 222, 258, 269, 280].map((x) => <path key={x} d={`M${x} 310a5 6 0 0 1 9 0z`} fill="var(--cfff4dc,#fff4dc)" />)}
      {/* trunk, lifted to hold the string */}
      <path d="M116 190C104 232 66 236 66 206 66 194 70 186 74 178" fill="none" stroke="var(--c93abbc,#93abbc)" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M100 222l8 9M84 228l2 11M62 214l-8 3" stroke="var(--c7690a3,#7690a3)" strokeWidth="2.6" strokeLinecap="round" />
      {/* head */}
      <circle cx="154" cy="158" r="58" fill="var(--c93abbc,#93abbc)" />
      <path d="M140 102c2-12 8-16 14-18M152 100c4-9 10-12 17-11" stroke="var(--c5d7587,#5d7587)" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M176 112C222 90 248 130 234 170 222 204 184 208 172 178 164 156 164 124 176 112z" fill="var(--c7f99ab,#7f99ab)" />
      <path d="M184 126C212 112 228 138 218 166 210 186 190 188 182 170 176 156 176 136 184 126z" fill="var(--cf4b9a8,#f4b9a8)" />
      <circle cx="128" cy="152" r="6.5" fill="var(--c2f3e4e,#2f3e4e)" />
      <circle cx="126" cy="150" r="2" fill="var(--cffffff,#ffffff)" />
      <path d="M118 140c5-6 12-7 17-3" fill="none" stroke="var(--c5d7587,#5d7587)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="138" cy="176" r="10" fill="var(--cf4b9a8,#f4b9a8)" fillOpacity="0.8" />
      <path d="M118 194c6 7 16 7 22 0" fill="none" stroke="var(--c5d7587,#5d7587)" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

/** A line of baby clothes. */
export function Washing({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 110" className={className} aria-hidden="true" overflow="visible">
      <path d="M-20 14Q180 48 380 14" fill="none" stroke="var(--c2f3e4e,#2f3e4e)" strokeWidth="2" />
      <g transform="translate(58 24) rotate(4)">
        <path d="M-26 0H-10C-6 9 6 9 10 0H26L38 18 24 28V44C24 54 14 60 8 60H-8C-14 60-24 54-24 44V28L-38 18z" fill="var(--c8fc9b4,#8fc9b4)" />
        <circle cy="26" r="3" fill="var(--cffffff,#ffffff)" /><circle cy="38" r="3" fill="var(--cffffff,#ffffff)" />
      </g>
      <g transform="translate(150 31)">
        <path d="M-14 0H10V34C10 38 14 40 22 40 32 40 32 56 20 56H-4C-12 56-14 50-14 44z" fill="var(--ce2684c,#e2684c)" />
        <path d="M-14 8H10" stroke="var(--cffffff,#ffffff)" strokeWidth="5" />
      </g>
      <g transform="translate(226 30)">
        <path d="M-32 0H32C32 26 28 46 0 50-28 46-32 26-32 0z" fill="var(--cffffff,#ffffff)" />
        <path d={HEART} transform="translate(0 22) scale(.36)" fill="var(--ce2684c,#e2684c)" />
      </g>
      <g transform="translate(308 22) rotate(-4)">
        <path d="M-22 0H22L28 52H6L0 24-6 52H-28z" fill="var(--c93abbc,#93abbc)" />
      </g>
      {[[34, 20], [80, 25], [140, 30], [156, 31], [200, 31], [252, 29], [290, 24], [326, 20]].map(([x, y]) => <rect key={x} x={x - 2.5} y={y - 6} width="5" height="14" rx="2" fill="var(--ca9763c,#a9763c)" />)}
    </svg>
  );
}

export const HeartMark = ({ className = "" }: { className?: string }) => (
  <svg viewBox="-42 -38 84 72" className={className} aria-hidden="true"><path d={HEART} fill="var(--ce2684c,#e2684c)" /></svg>
);

export function HeartSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill="var(--cfff8e6,#fff8e6)" stroke="var(--c93abbc,#93abbc)" strokeWidth="4" />
      <path d={HEART} transform="translate(0 3)" fill="var(--ce2684c,#e2684c)" />
    </svg>
  );
}
