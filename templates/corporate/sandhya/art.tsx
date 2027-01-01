/** x, width, height, windows across */
const FAR = [[0, 46, 96], [40, 34, 130], [80, 52, 84], [138, 30, 150], [172, 56, 104], [232, 38, 138], [276, 50, 92], [330, 34, 122], [360, 44, 100]] as const;
const NEAR = [[-6, 54, 78, 4], [54, 44, 118, 3], [104, 66, 62, 5], [176, 40, 142, 3], [222, 58, 88, 4], [286, 42, 126, 3], [334, 72, 74, 5]] as const;

/** Lit windows follow a fixed pattern, so every page looks the same. */
const lit = (a: number, b: number, c: number) => (a * 7 + b * 5 + c * 3) % 4 !== 0;

export function City({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 230" preserveAspectRatio="xMidYMax meet" className={className} aria-hidden="true">
      <g id="sa-city">
        {FAR.map(([x, w, h]) => <rect key={x} x={x} y={230 - h - 28} width={w} height={h + 28} fill="var(--c7a4a51,#7a4a51)" fillOpacity="0.55" />)}
        <path d="M155 60V38M249 74V52" stroke="var(--c7a4a51,#7a4a51)" strokeOpacity="0.7" strokeWidth="2" />
        {NEAR.map(([x, w, h, across], b) => (
          <g key={x}>
            <rect x={x} y={230 - h} width={w} height={h} fill="var(--c0d2530,#0d2530)" />
            {Array.from({ length: Math.floor((h - 14) / 13) }, (_, row) =>
              Array.from({ length: across }, (_, col) => lit(b, row, col) && (
                <rect key={`${row}-${col}`} x={x + 6 + col * ((w - 12) / across) + 1} y={230 - h + 9 + row * 13} width={(w - 12) / across - 4} height="6" fill={(row + col + b) % 5 === 0 ? "var(--cfff0c9,#fff0c9)" : "var(--cf2b27a,#f2b27a)"} />
              )),
            )}
          </g>
        ))}
        <path d="M196 88V58" stroke="var(--c0d2530,#0d2530)" strokeWidth="3" />
        <circle cx="196" cy="57" r="3" fill="var(--cff8f6b,#ff8f6b)" />
        <path d="M286 104L307 88 328 104z" fill="var(--c0d2530,#0d2530)" />
      </g>
      {/* The city goes on to both sides of a wide screen. */}
      {[-800, -400, 400, 800].map((x) => <use key={x} href="#sa-city" x={x} />)}
    </svg>
  );
}

export function CitySeal() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <clipPath id="sa-seal"><circle cx="50" cy="50" r="46" /></clipPath>
      <circle cx="50" cy="50" r="48" fill="var(--cf7ead8,#f7ead8)" />
      <g clipPath="url(#sa-seal)">
        <rect width="100" height="100" fill="var(--ce58f64,#e58f64)" />
        <circle cx="50" cy="52" r="20" fill="var(--cffd9a0,#ffd9a0)" />
        <path d="M0 100V66H20V52H36V72H46V38H62V60H78V70H100V100z" fill="var(--c0d2530,#0d2530)" />
      </g>
    </svg>
  );
}
