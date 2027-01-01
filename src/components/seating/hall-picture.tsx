import { AreaArt } from "@/components/seating/area-art";
import { chairPlan, countPeople, floorBoxes, floorEnd, guestsAt, initials, personName, tableDrawing, type AreaView, type SeatGuest, type TableView } from "@/lib/seating";

const short = (name: string, most = 14) => (name.length > most ? `${name.slice(0, most - 1)}…` : name);

/** The hall as one picture: for printing, and small (without words on the tables) as a preview. */
export function HallPicture({ tables, areas, guests = [], small = false, label, className }: { tables: TableView[]; areas: AreaView[]; guests?: SeatGuest[]; small?: boolean; label: string; className: string }) {
  const end = floorEnd(floorBoxes({ tables, areas }));
  return (
    <svg viewBox={`0 0 ${end.w + 1} ${end.h + 1}`} role="img" aria-label={label} className={className}>
      {areas.map((area) => (
        <g key={area.id} transform={`translate(${area.x} ${area.y})`} textAnchor="middle" fill="#2a2c1c">
          <rect width={area.w} height={area.h} rx=".6" fill="#fbf3d3" stroke="#4a5a24" strokeWidth={small ? 0.25 : 0.12} />
          <AreaArt name={area.name} w={area.w} h={area.h} />
          {(!small || area.w > 7) && <text x={area.w / 2} y={area.h / 2 + 0.35} fontSize={small ? 1.9 : Math.min(1.1, (area.w / area.name.length) * 1.7)} fontWeight="600" stroke="#fff" strokeWidth=".35" paintOrder="stroke">{short(area.name, 18)}</text>}
        </g>
      ))}
      {tables.map((table) => {
        const { top, chairs } = tableDrawing(table);
        const plan = chairPlan(table.seats, guestsAt(guests, table.id));
        const middle = { x: top.x + top.w / 2, y: top.y + top.h / 2 };
        return (
          <g key={table.id} transform={`translate(${table.x} ${table.y})`} textAnchor="middle" fill="#2a2c1c">
            <rect x={top.x} y={top.y} width={top.w} height={top.h} rx={table.shape === "round" ? top.w / 2 : 0.6} fill={small ? "#f7e39a" : "#fff"} stroke="#4a5a24" strokeWidth={small ? 0.25 : 0.12} />
            {chairs.map((chair, i) => {
              const sitter = plan[i];
              return (
                <g key={i}>
                  <circle cx={chair.x} cy={chair.y} r={small ? 0.6 : 0.8} fill={small ? "#a87c12" : sitter ? "#f7e39a" : "#fff"} stroke={small ? "none" : "#4a5a24"} strokeWidth=".06" />
                  {!small && <text x={chair.x} y={chair.y + 0.24} fontSize=".65">{sitter ? initials(personName(sitter)) : i + 1}</text>}
                </g>
              );
            })}
            {!small && (
              <g transform={table.turned && table.shape !== "round" ? `rotate(90 ${middle.x} ${middle.y})` : undefined}>
                <text x={middle.x} y={middle.y - 0.1} fontSize=".8" fontWeight="600">{short(table.name)}</text>
                <text x={middle.x} y={middle.y + 0.95} fontSize=".75">{countPeople(guestsAt(guests, table.id))} / {table.seats}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
