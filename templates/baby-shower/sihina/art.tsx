const STAR = "M0-24C3-10 10-5 24-4 12 3 9 10 13 24 2 16-6 16-15 22-10 9-12 2-23-6-9-6-3-11 0-24z";
const CLOUD = "M-44 16C-66 16-64-10-44-10-42-32-10-36-2-18 10-30 38-24 34-4 58-6 58 16 38 16z";

function Hang({ x, drop, children }: { x: number; drop: number; children: React.ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d={`M0-40V${drop}`} stroke="var(--c7a4fa8,#7a4fa8)" strokeOpacity="0.6" strokeWidth="1.5" />
      <g transform={`translate(0 ${drop})`}>{children}</g>
    </g>
  );
}

/** A cot mobile that hangs from the top of the page. */
export function Mobile({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 280" className={className} aria-hidden="true" overflow="visible">
      <Hang x={38} drop={120}><path d={STAR} transform="translate(0 20)" fill="var(--cf0b86a,#f0b86a)" /></Hang>
      <Hang x={88} drop={52}><path d={CLOUD} transform="translate(2 24) scale(.72)" fill="var(--cffffff,#ffffff)" /></Hang>
      <Hang x={272} drop={36}><path d={STAR} transform="translate(0 16) scale(.8) rotate(18)" fill="var(--cf7a9b8,#f7a9b8)" /></Hang>
      <Hang x={322} drop={104}><path d={CLOUD} transform="translate(-2 26) scale(.8)" fill="var(--cffffff,#ffffff)" /></Hang>
      <Hang x={104} drop={196}><path d={STAR} transform="translate(0 14) scale(.6) rotate(30)" fill="var(--c8fcdbd,#8fcdbd)" /></Hang>
      <Hang x={296} drop={206}><path d={STAR} transform="translate(0 16) scale(.7) rotate(-14)" fill="var(--cf0b86a,#f0b86a)" /></Hang>
      <Hang x={190} drop={64}>
        {/* sleeping moon */}
        <path d="M14 0A76 76 0 1 0 74 112 62 62 0 1 1 14 0z" fill="var(--cfff6dd,#fff6dd)" stroke="var(--ce8cf9a,#e8cf9a)" strokeWidth="2" />
        <path d="M-40 70c5 6 13 6 18 0" fill="none" stroke="var(--c35284f,#35284f)" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M-37 74l-4 5M-31 76v6M-25 74l4 5" stroke="var(--c35284f,#35284f)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="-44" cy="92" r="8" fill="var(--cf7a9b8,#f7a9b8)" fillOpacity="0.8" />
        <path d="M-22 102c4 4 9 4 12 0" fill="none" stroke="var(--c35284f,#35284f)" strokeWidth="3" strokeLinecap="round" />
      </Hang>
    </svg>
  );
}

export function Clouds({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 90" preserveAspectRatio="none" className={className} aria-hidden="true">
      <path d="M0 90V58C14 34 48 36 56 54 68 20 118 22 126 50 142 34 170 40 174 58 190 22 246 22 254 52 270 36 296 40 302 56 316 26 356 28 364 52 376 42 392 44 400 52V90z" fill="var(--cffffff,#ffffff)" />
    </svg>
  );
}

export const StarMark = ({ className = "", fill = "var(--cf0b86a,#f0b86a)" }: { className?: string; fill?: string }) => (
  <svg viewBox="-26 -26 52 52" className={className} aria-hidden="true"><path d={STAR} fill={fill} /></svg>
);

export function MoonSeal() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="48" fill="var(--c5d3b86,#5d3b86)" />
      <path d="M6-30A31 31 0 1 0 30 12 25 25 0 1 1 6-30z" fill="var(--cfff6dd,#fff6dd)" />
      <path d={STAR} transform="translate(18 -12) scale(.42)" fill="var(--cf0b86a,#f0b86a)" />
    </svg>
  );
}
