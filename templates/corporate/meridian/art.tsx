const BLUE = "var(--c1f3fd6,#1f3fd6)";
const SKY = "var(--ca9b9ff,#a9b9ff)";
const INK = "var(--c101828,#101828)";
const SIGNAL = "var(--cff6a45,#ff6a45)";
const PALE = "var(--cdfe4f5,#dfe4f5)";

/** One 60 by 60 tile. */
function Tile({ kind, x, y, fill, back }: { kind: "quarter" | "disc" | "half" | "bars" | "step" | "plain"; x: number; y: number; fill: string; back: string }) {
  return (
    <g transform={`translate(${x * 60} ${y * 60})`}>
      <rect width="60.5" height="60.5" fill={back} />
      {kind === "quarter" && <path d="M0 0H60A60 60 0 0 1 0 60z" fill={fill} />}
      {kind === "disc" && <circle cx="30" cy="30" r="19" fill={fill} />}
      {kind === "half" && <path d="M0 60A30 30 0 0 1 60 60z" fill={fill} />}
      {kind === "bars" && [6, 22, 38].map((top) => <rect key={top} y={top + 3} width="60" height="8" fill={fill} />)}
      {kind === "step" && <path d="M0 60V40H20V20H40V0H60V60z" fill={fill} />}
    </g>
  );
}

export function Tiles({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 180" preserveAspectRatio="xMaxYMid slice" className={className} aria-hidden="true">
      <Tile kind="quarter" x={0} y={0} fill={BLUE} back={PALE} />
      <Tile kind="bars" x={1} y={0} fill={INK} back="var(--cf6f7fa,#f6f7fa)" />
      <Tile kind="disc" x={2} y={0} fill={SIGNAL} back={PALE} />
      <Tile kind="plain" x={3} y={0} fill={BLUE} back={BLUE} />
      <Tile kind="half" x={4} y={0} fill={SKY} back={BLUE} />
      <Tile kind="step" x={5} y={0} fill={INK} back={SKY} />
      <Tile kind="step" x={0} y={1} fill={SKY} back={INK} />
      <Tile kind="plain" x={1} y={1} fill={BLUE} back={BLUE} />
      <Tile kind="quarter" x={2} y={1} fill="var(--cf6f7fa,#f6f7fa)" back={BLUE} />
      <Tile kind="bars" x={3} y={1} fill={BLUE} back={SKY} />
      <Tile kind="quarter" x={4} y={1} fill={INK} back={PALE} />
      <Tile kind="disc" x={5} y={1} fill="var(--cf6f7fa,#f6f7fa)" back={BLUE} />
      <Tile kind="half" x={0} y={2} fill={SIGNAL} back={PALE} />
      <Tile kind="step" x={1} y={2} fill={BLUE} back={PALE} />
      <Tile kind="plain" x={2} y={2} fill={INK} back={INK} />
      <Tile kind="half" x={3} y={2} fill={BLUE} back="var(--cf6f7fa,#f6f7fa)" />
      <Tile kind="plain" x={4} y={2} fill={SKY} back={SKY} />
      <Tile kind="quarter" x={5} y={2} fill={BLUE} back={PALE} />
    </svg>
  );
}

export function TileSeal() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="var(--cffffff,#ffffff)" />
      <path d="M50 10A40 40 0 0 1 90 50H50z" fill={SIGNAL} />
      <path d="M50 90A40 40 0 0 1 10 50H50z" fill={BLUE} />
      <path d="M50 50V10A40 40 0 0 0 10 50z" fill={INK} />
    </svg>
  );
}
