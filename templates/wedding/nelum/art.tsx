const PETAL = "M0 0C-30-22-36-70 0-118 36-70 30-22 0 0z";
const VEINS = "M0-8V-98M0-12C-12-34-17-60-9-88M0-12C12-34 17-60 9-88";
/** From the back to the front: angle and size of each petal. */
const LAYERS: { angles: number[]; size: number; fill: string }[] = [
  { angles: [-62, -38, -13, 13, 38, 62], size: 1.22, fill: "back" },
  { angles: [-80, -50, -25, 0, 25, 50, 80], size: 1.12, fill: "middle" },
  { angles: [-64, -36, -12, 12, 36, 64], size: 0.92, fill: "front" },
  { angles: [-46, 46, -23, 23, 0], size: 0.68, fill: "front" },
];

function Flower({ id }: { id: string }) {
  return LAYERS.map(({ angles, size, fill }, layer) => angles.map((angle) => (
    <g key={`${layer}${angle}`} transform={`rotate(${angle}) scale(${size})`}>
      <path d={PETAL} fill={`url(#${id}-${fill})`} stroke="var(--cc79a4e,#c79a4e)" strokeWidth="1.1" />
      <path d={VEINS} fill="none" stroke="var(--cc0628d,#c0628d)" strokeOpacity="0.35" strokeWidth="0.7" />
    </g>
  )));
}

const Colours = ({ id }: { id: string }) => (
  <defs>
    {([["back", "var(--cf2a9c3,#f2a9c3)", "var(--cc9548a,#c9548a)"], ["middle", "var(--cfbd3df,#fbd3df)", "var(--cdd74a2,#dd74a2)"], ["front", "var(--cfff6f4,#fff6f4)", "var(--cf0a3c0,#f0a3c0)"]] as const).map(([name, base, tip]) => (
      <linearGradient key={name} id={`${id}-${name}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0.1" stopColor={base} /><stop offset="1" stopColor={tip} /></linearGradient>
    ))}
    <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c8db89a,#8db89a)" /><stop offset="1" stopColor="var(--c3f7a66,#3f7a66)" /></linearGradient>
  </defs>
);

const Leaf = ({ x, y, r, tilt = 0 }: { x: number; y: number; r: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(1 .36)`}>
    <circle r={r} fill="url(#ne-leaf)" stroke="var(--cc79a4e,#c79a4e)" strokeWidth="1.6" />
    {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M0 0L0 ${-r * 0.93}`} transform={`rotate(${(i * 360) / 14})`} stroke="var(--cd7e8d2,#d7e8d2)" strokeOpacity="0.55" strokeWidth="1.3" />)}
  </g>
);

/** A bud on a long stem. */
const Bud = ({ x, top, lean }: { x: number; top: number; lean: number }) => (
  <g>
    <path d={`M${x} ${top}Q${x + lean} ${(top + 330) / 2} ${x + lean * 1.4} 330`} fill="none" stroke="var(--c3f7a66,#3f7a66)" strokeWidth="4" />
    <g transform={`translate(${x} ${top + 4}) rotate(${-lean * 0.5}) scale(.62)`}>
      {[-16, 16, 0].map((angle) => <path key={angle} d={PETAL} transform={`rotate(${angle})`} fill={`url(#ne-${angle ? "back" : "middle"})`} stroke="var(--cc79a4e,#c79a4e)" strokeWidth="1.4" />)}
    </g>
  </g>
);

/** The pond: outside 0 to 400 is seen only on wide screens. */
export function Lotus({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMax meet" overflow="visible" className={className} aria-hidden="true">
      <Colours id="ne" />
      <Bud x={52} top={96} lean={16} />
      <Bud x={352} top={62} lean={-18} />
      <Bud x={-170} top={120} lean={-14} />
      <Bud x={560} top={104} lean={20} />
      <Leaf x={-90} y={290} r={130} tilt={-4} />
      <Leaf x={500} y={292} r={140} tilt={4} />
      <Leaf x={-330} y={306} r={130} />
      <Leaf x={740} y={304} r={130} />
      <Leaf x={70} y={304} r={120} tilt={5} />
      <Leaf x={338} y={306} r={124} tilt={-5} />
      <g transform="translate(200 284) scale(1.72)"><Flower id="ne" /></g>
      <Leaf x={200} y={330} r={170} />
    </svg>
  );
}

export function LotusMark({ id, className = "", round = false }: { id: string; className?: string; round?: boolean }) {
  return (
    <svg viewBox={round ? "-150 -150 300 300" : "-150 -150 300 160"} className={className} aria-hidden="true">
      <Colours id={id} />
      {round && <circle r="146" fill="var(--c4a2140,#4a2140)" stroke="var(--cd9b06a,#d9b06a)" strokeWidth="6" />}
      <g transform={round ? "translate(0 56) scale(.86)" : undefined}><Flower id={id} /></g>
    </svg>
  );
}
