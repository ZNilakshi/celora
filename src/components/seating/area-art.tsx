import type { ReactNode } from "react";

/** A small drawing for each part of a hall, seen from above. Drawn in floor squares, so it can stand inside another picture. */
export function AreaArt({ name, w, h }: { name: string; w: number; h: number }) {
  const line = { fill: "none", stroke: "#4b2382", strokeWidth: 0.12 };
  const soft = { fill: "#cfd3ff" };
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2;
  const many = (count: number, draw: (at: number) => ReactNode) => Array.from({ length: Math.max(0, Math.min(60, Math.floor(count))) }, (_, i) => draw(i));
  const dishes = <><rect x=".5" y=".5" width={w - 1} height={h - 1} rx=".4" {...line} />{many((w - 1) / 1.8, (i) => <circle key={i} cx={1.4 + i * 1.8} cy={h - 1.3} r=".45" {...soft} />)}</>;
  const pieces: Record<string, ReactNode> = {
    Poruwa: <>
      <rect x=".5" y=".5" width={w - 1} height={h - 1} rx=".5" {...soft} opacity=".6" /><rect x="1.2" y="1.2" width={w - 2.4} height={h - 2.4} rx=".3" {...line} />
      {[[1.2, 1.2], [w - 1.2, 1.2], [1.2, h - 1.2], [w - 1.2, h - 1.2]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r=".6" fill="#4b2382" />)}
      {many(8, (i) => <ellipse key={i} cx={cx} cy={cy - r * 0.36} rx={r * 0.12} ry={r * 0.26} {...line} transform={`rotate(${i * 45} ${cx} ${cy})`} />)}
    </>,
    Stage: <><rect x=".3" y=".3" width={w - 0.6} height={h - 0.6} {...soft} opacity=".5" />{many(h - 1, (i) => <line key={i} x1=".3" x2={w - 0.3} y1={i + 1} y2={i + 1} stroke="#fff" strokeWidth=".12" />)}</>,
    "Dance floor": <>{Array.from({ length: Math.ceil(h / 2) }, (_, y) => Array.from({ length: Math.ceil(w / 2) }, (_, x) => ((x + y) % 2 ? null : <rect key={`${x} ${y}`} x={x * 2} y={y * 2} width={Math.min(2, w - x * 2)} height={Math.min(2, h - y * 2)} {...soft} opacity=".55" />)))}</>,
    Buffet: dishes, Bar: dishes, "Drinks table": dishes,
    "Cake table": <>{[0.8, 0.52, 0.24].map((part) => <circle key={part} cx={cx} cy={cy} r={r * part} {...line} fill={part === 0.8 ? "#cfd3ff" : "#fff"} />)}</>,
    "Oil lamp": <>{many(7, (i) => <circle key={i} cx={cx + r * 0.6 * Math.sin((i * 2 * Math.PI) / 7)} cy={cy - r * 0.6 * Math.cos((i * 2 * Math.PI) / 7)} r=".28" fill="#4b2382" />)}<circle cx={cx} cy={cy} r={r * 0.34} {...soft} /></>,
    "DJ / Band": <><rect x=".5" y=".7" width="1.6" height={h - 1.4} rx=".2" {...soft} /><rect x={w - 2.1} y=".7" width="1.6" height={h - 1.4} rx=".2" {...soft} /><circle cx="1.3" cy={cy} r=".5" fill="#4b2382" /><circle cx={w - 1.3} cy={cy} r=".5" fill="#4b2382" /></>,
    Settee: <><rect x=".4" y=".4" width={w - 0.8} height={h - 0.8} rx="1" {...soft} opacity=".7" /><rect x="1.4" y={h * 0.38} width={w - 2.8} height={h * 0.5} rx=".6" fill="#fff" /></>,
    "Gift table": <><rect x=".6" y=".5" width={w - 1.2} height={h - 1} rx=".3" {...soft} opacity=".7" /><path d={`M${cx} .5V${h - 0.5}M.6 ${cy}H${w - 0.6}`} stroke="#fff" strokeWidth=".35" /></>,
    "Photo corner": <><rect x=".5" y=".5" width={w - 1} height={h - 1} rx=".3" {...line} /><rect x="1.1" y="1.1" width={w - 2.2} height={h - 2.2} rx=".2" {...soft} opacity=".6" /></>,
    Entrance: <path d={`M.4 ${h - 0.4}V.4A${cx - 0.4} ${h - 0.8} 0 0 1 ${cx} ${h - 0.4}A${cx - 0.4} ${h - 0.8} 0 0 1 ${w - 0.4} .4V${h - 0.4}`} {...line} fill="#f0f3ff" />,
    Screen: <rect x=".4" y={cy - 0.3} width={w - 0.8} height=".6" fill="#4b2382" />,
  };
  return <>{pieces[name] ?? null}</>;
}
