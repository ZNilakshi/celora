"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { AreaArt } from "@/components/seating/area-art";
import { answerLook, isOver, samePick, type SeatActions } from "@/components/seating/parts";
import type { Board } from "@/components/seating/use-board";
import { useDrag } from "@/components/seating/use-drag";
import { callApi } from "@/lib/api-client";
import { AREA_SIZE, CHAIR, chairPlan, FLOOR, floorBoxes, floorEnd, guestsAt, initials, onFloor, personName, tableDrawing, type AreaView, type Box, type TableView } from "@/lib/seating";

type Point = { x: number; y: number };
type Thing = { kind: "table" | "area" | "size"; id: string; box: Box; /** Where the pointer holds it, from its corner. */ hold: Point };
const ZOOM = { min: 0.2, max: 2 };
/** Below this the chairs are only dots, and a table shows its number. */
const CLOSE = 0.55;
/** Room under the hall for the zoom buttons, in pixels. */
const TOOLS = 56;
const STEPS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const at = ({ x, y, w, h }: Box) => ({ left: `${x}rem`, top: `${y}rem`, width: `${w}rem`, height: `${h}rem` });
const same = (a: Box, b: Box) => a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;

/** Where on the floor a point of the screen is, in squares. Null outside the floor. */
export function floorPoint(point: Point): Point | null {
  const view = document.querySelector("[data-floor-view]")?.getBoundingClientRect();
  const canvas = document.querySelector<HTMLElement>("[data-floor]");
  if (!view || !canvas || point.x < view.left || point.x > view.right || point.y < view.top || point.y > view.bottom) return null;
  const box = canvas.getBoundingClientRect();
  const square = (rem() * box.width) / canvas.offsetWidth;
  return { x: (point.x - box.left) / square, y: (point.y - box.top) / square };
}

/** The hall from above. Everything is dragged; arrow keys move the table or area in focus, and Delete removes it. */
export function Floor({ eventId, board, actions, zoom, setZoom, fitKey, adding, full, onFull, className = "" }: {
  eventId: string; board: Board; actions: SeatActions; zoom: number; setZoom: (zoom: number) => void; /** The hall is fitted again when this changes. */ fitKey: number; /** Something is being dragged in. */ adding: boolean; full: boolean; onFull: () => void; className?: string;
}) {
  const { tables, areas, guests } = board.shown;
  const [placing, setPlacing] = useState<{ id: string; box: Box } | null>(null);
  /** Space on the left that puts a small hall in the middle, in pixels. It stays while things are moved, so they land where they are dropped. */
  const [shift, setShift] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  /** The host chose a zoom of their own for this arrangement. */
  const own = useRef<string | null>(null);
  const url = `/api/events/${eventId}`;
  const used = floorEnd(floorBoxes(board.shown));
  const hall = `${fitKey} ${full}`;

  const middle = (box: HTMLElement, scale: number) => setShift(Math.max(0, Math.floor((box.clientWidth - (used.w + 1) * rem() * scale) / 2)));
  const steps = (point: Point) => {
    const { left, top } = canvas.current!.getBoundingClientRect();
    return { x: (point.x - left) / (rem() * zoom), y: (point.y - top) / (rem() * zoom) };
  };
  const limit = (value: number, room: number) => Math.min(AREA_SIZE.max, Math.floor(room), Math.max(AREA_SIZE.min, Math.round(value)));
  function boxFor({ kind, box, hold }: Thing, point: Point): Box {
    const here = steps(point);
    return kind === "size"
      ? { ...box, w: limit(here.x - box.x + hold.x, FLOOR.width - box.x), h: limit(here.y - box.y + hold.y, FLOOR.height - box.y) }
      : { ...box, ...onFloor({ x: here.x - hold.x, y: here.y - hold.y }, box) };
  }
  function store(kind: Thing["kind"], id: string, box: Box, key?: string) {
    const { x, y, w, h } = box;
    if (kind === "table") board.change(() => callApi(`${url}/tables/${id}`, "PUT", { x, y }), { key, next: (now) => ({ ...now, tables: now.tables.map((table) => (table.id === id ? { ...table, x, y } : table)) }) });
    else board.change(() => callApi(`${url}/areas/${id}`, "PUT", { x, y, w, h }), { key, next: (now) => ({ ...now, areas: now.areas.map((area) => (area.id === id ? { ...area, x, y, w, h } : area)) }) });
  }
  const { start, cancel } = useDrag<Thing>({
    move: (thing, point) => {
      own.current = hall;
      const box = boxFor(thing, point);
      setPlacing((now) => (now && now.id === thing.id && same(now.box, box) ? now : { id: thing.id, box }));
    },
    drop: (thing, _over, point) => {
      const box = boxFor(thing, point);
      setPlacing(null);
      if (!same(box, thing.box)) store(thing.kind, thing.id, box);
    },
    cancel: () => setPlacing(null),
  });
  const isChosen = (id: string) => actions.chosen?.id === id;
  const grab = (event: PointerEvent, kind: Thing["kind"], id: string, box: Box) => {
    const here = steps({ x: event.clientX, y: event.clientY });
    // What is chosen moves at once under a finger. Everything else needs a short hold, so the floor can still slide.
    start(event, { kind, id, box, hold: kind === "size" ? { x: box.x + box.w - here.x, y: box.y + box.h - here.y } : { x: here.x - box.x, y: here.y - box.y } }, isChosen(id));
  };
  function keys(event: KeyboardEvent, kind: "table" | "area", id: string, box: Box) {
    if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); actions.remove({ kind, id }); return; }
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const place = onFloor({ x: box.x + step[0], y: box.y + step[1] }, box);
    if (place.x !== box.x || place.y !== box.y) store(kind, id, { ...box, ...place }, `keys ${id}`);
  }

  /** Keeps the point under the fingers, or the middle, where it is. */
  function zoomTo(value: number, focus?: Point) {
    const box = view.current!;
    const next = Math.min(ZOOM.max, Math.max(ZOOM.min, value));
    const { left, top } = box.getBoundingClientRect();
    const spot = focus ? { x: focus.x - left, y: focus.y - top } : { x: box.clientWidth / 2, y: box.clientHeight / 2 };
    const place = { x: (box.scrollLeft + spot.x) / zoom, y: (box.scrollTop + spot.y) / zoom };
    own.current = hall;
    setZoom(next);
    middle(box, next);
    requestAnimationFrame(() => box.scrollTo(place.x * next - spot.x, place.y * next - spot.y));
  }
  function fit() {
    const box = view.current;
    if (!box?.clientWidth) return;
    const next = Math.min(1, Math.max(ZOOM.min, Math.floor(100 * Math.min(box.clientWidth / ((used.w + 1) * rem()), (box.clientHeight - TOOLS) / ((used.h + 1) * rem()))) / 100));
    setZoom(next);
    middle(box, next);
    box.scrollTo(0, 0);
  }
  useEffect(() => { if (adding) own.current = hall; }, [adding, hall]);
  const latest = useRef({ zoom, zoomTo, fit, cancel, hall });
  useEffect(() => { latest.current = { zoom, zoomTo, fit, cancel, hall }; });
  useEffect(() => {
    const watch = new ResizeObserver(() => { if (own.current !== latest.current.hall) latest.current.fit(); });
    watch.observe(view.current!);
    return () => watch.disconnect();
  }, [hall, used.w, used.h]);
  useEffect(() => {
    const box = view.current!;
    let pinch: { size: number; zoom: number } | null = null;
    const size = ([a, b]: TouchList) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const begin = (event: TouchEvent) => { if (event.touches.length === 2) { latest.current.cancel(); pinch = { size: size(event.touches), zoom: latest.current.zoom }; } };
    const move = (event: TouchEvent) => {
      if (!pinch || event.touches.length !== 2) return;
      if (event.cancelable) event.preventDefault();
      const [a, b] = event.touches;
      latest.current.zoomTo((pinch.zoom * size(event.touches)) / pinch.size, { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
    };
    const end = () => { pinch = null; };
    box.addEventListener("touchstart", begin, { passive: true });
    box.addEventListener("touchmove", move, { passive: false });
    box.addEventListener("touchend", end);
    box.addEventListener("touchcancel", end);
    return () => { box.removeEventListener("touchstart", begin); box.removeEventListener("touchmove", move); box.removeEventListener("touchend", end); box.removeEventListener("touchcancel", end); };
  }, []);

  const end = placing ? floorEnd([...floorBoxes(board.shown), placing.box]) : used;
  const size = { w: Math.min(FLOOR.width, end.w + 1 + (placing ? 6 : 0)), h: Math.min(FLOOR.height, end.h + 1 + (placing ? 6 : 0)) };
  const boxOf = (id: string, box: Box) => (placing?.id === id ? placing.box : box);
  const near = zoom >= CLOSE;

  return (
    <div className={`flex min-h-0 min-w-0 flex-col gap-3 ${className}`}>
      <div className={`relative min-h-0 ${full ? "flex-1" : ""}`}>
        <div ref={view} data-scroll data-floor-view className={`w-full touch-pan-x touch-pan-y overflow-auto overscroll-contain rounded-3xl border border-line bg-paper ${full ? "h-full" : "h-[56svh] min-h-80 lg:h-[72vh]"}`}>
          <div className="relative min-h-full min-w-full bg-[radial-gradient(var(--color-line)_1px,transparent_1px)]" style={{ width: `${size.w * zoom}rem`, height: `calc(${size.h * zoom}rem + ${TOOLS}px)`, backgroundSize: `${zoom < CLOSE ? 2 * zoom : zoom}rem ${zoom < CLOSE ? 2 * zoom : zoom}rem` }}>
            <div ref={canvas} data-floor className="absolute top-0 origin-top-left" style={{ left: shift, width: `${size.w}rem`, height: `${size.h}rem`, transform: `scale(${zoom})` }}>
              {areas.map((area) => <FloorArea key={area.id} area={area} box={boxOf(area.id, area)} zoom={zoom} moving={placing?.id === area.id} chosen={isChosen(area.id)} actions={actions} grab={grab} keys={keys} />)}
              {tables.map((table) => {
                const { w, h, top, chairs } = tableDrawing(table);
                const box = boxOf(table.id, { x: table.x, y: table.y, w, h });
                const plan = chairPlan(table.seats, guestsAt(guests, table.id));
                const people = plan.filter(Boolean).length;
                const over = isOver(actions.over, table);
                const round = table.shape === "round";
                const sideways = table.turned && !round;
                return (
                  <div key={table.id} data-drop={`table:${table.id}`} onPointerDown={(event) => grab(event, "table", table.id, box)}
                    className={`absolute cursor-move select-none [-webkit-touch-callout:none] ${isChosen(table.id) ? "z-10 touch-none" : ""} ${placing?.id === table.id ? "z-20 opacity-80" : ""}`} style={at(box)}>
                    {/* The whole place of the table is its button, so it stays easy to tap when the hall is small. */}
                    <button type="button" onClick={() => actions.onTable(table)} onKeyDown={(event) => keys(event, "table", table.id, box)} aria-pressed={actions.pickedGuest ? undefined : isChosen(table.id)}
                      aria-label={`${actions.pickedGuest ? `Seat ${actions.pickedGuest.name} at ` : ""}${table.name}, ${people} of ${table.seats} seats taken`}
                      className={`group absolute inset-0 cursor-move ${round ? "rounded-full" : "rounded-2xl"} ${isChosen(table.id) ? "bg-indigo/10 outline-indigo" : ""}`} style={isChosen(table.id) ? { outlineStyle: "solid", outlineWidth: `${2 / zoom}px`, outlineOffset: 0 } : undefined}>
                      <span className={`absolute grid place-content-center overflow-hidden border-2 px-0.5 text-center leading-tight ${round ? "rounded-full" : "rounded-xl"} ${people > table.seats || (over && actions.overBad) ? "border-danger bg-[#f7e1df]" : over ? "border-violet bg-indigo-light" : people === table.seats ? "border-violet bg-mist" : "border-indigo bg-white group-hover:bg-mist"}`}
                        style={{ ...at(top), writingMode: sideways && near ? "vertical-rl" : undefined, fontSize: `${near ? Math.min(1, Math.max(0.8, 0.62 / zoom)) : Math.min(top.w * 0.55, 0.75 / zoom)}rem` }}>
                        {near ? <><span className="line-clamp-2 font-semibold wrap-anywhere">{table.name}</span><span>{people}/{table.seats}</span></> : <span className="font-semibold">{table.name.match(/^Table (\d+)$/)?.[1] ?? (!table.turned && table.name.length * 0.4 < top.w * zoom ? table.name : initials(table.name))}</span>}
                      </span>
                    </button>
                    {chairs.map((middle, i) => <Chair key={i} table={table} chair={i + 1} middle={middle} sitter={plan[i]} near={near} actions={actions} />)}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div role="group" aria-label="Zoom" className="absolute right-2 bottom-2 flex items-center rounded-full border border-line bg-paper/95 p-0.5 shadow-md">
          <Tool label="Zoom out" disabled={zoom <= ZOOM.min} onClick={() => zoomTo(zoom / 1.3)}>−</Tool>
          <Tool label="Show at 100%" onClick={() => zoomTo(1)}><span className="text-sm">{Math.round(zoom * 100)}%</span></Tool>
          <Tool label="Zoom in" disabled={zoom >= ZOOM.max} onClick={() => zoomTo(zoom * 1.3)}>+</Tool>
          <Tool label="Fit everything" onClick={() => { own.current = null; fit(); }}><span className="text-sm">Fit</span></Tool>
          <Tool label={full ? "Close full screen" : "Full screen"} onClick={onFull}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d={full ? "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" : "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"} /></svg></Tool>
        </div>
      </div>
      {!full && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
          {([["border-violet bg-violet", "Coming"], ["border-indigo bg-indigo-light", "Maybe"], ["border-dashed border-violet bg-white", "No reply yet"], ["border-line bg-mist", "Free chair"]] as const).map(([look, label]) => <span key={label} className="flex items-center gap-1.5"><span className={`size-3.5 rounded-full border ${look}`} />{label}</span>)}
          <span>One square is about 1 foot.</span>
        </p>
      )}
    </div>
  );
}

function Tool({ label, children, ...props }: { label: string; children: ReactNode; disabled?: boolean; onClick: () => void }) {
  return <button type="button" aria-label={label} title={label} {...props} className="grid min-h-11 min-w-11 place-items-center rounded-full px-1.5 text-xl font-semibold text-violet hover:bg-mist disabled:opacity-40">{children}</button>;
}

function Chair({ table, chair, middle, sitter, near, actions }: { table: TableView; chair: number; middle: Point; sitter: ReturnType<typeof chairPlan>[number]; near: boolean; actions: SeatActions }) {
  const drop = `chair:${table.id}:${chair}`;
  const style = at({ x: middle.x - CHAIR / 2, y: middle.y - CHAIR / 2, w: CHAIR, h: CHAIR });
  const base = "absolute grid place-items-center rounded-full border text-[0.7rem] leading-none font-semibold";
  // From far away a finger cannot hit one chair, so the table below gets the tap.
  if (!near) return <span aria-hidden="true" className={`${base} pointer-events-none ${sitter ? (sitter.guest.answer === "accept" ? "border-violet bg-violet" : "border-indigo bg-indigo") : "border-violet/40 bg-mist"}`} style={style} />;
  const over = actions.over === drop ? "outline-2 outline-offset-1 outline-violet" : "";
  if (!sitter) {
    const look = `${base} border-violet/30 bg-mist text-ink-soft ${over}`;
    // Not in the tab order: the list view offers the same chairs with the keyboard.
    return actions.pickedGuest
      ? <button type="button" tabIndex={-1} data-drop={drop} aria-label={`Chair ${chair} at ${table.name}, for ${actions.pickedGuest.name}`} onClick={() => actions.onChair(table, chair, null)} className={`${look} hover:border-violet`} style={style}>{chair}</button>
      : <span data-drop={drop} aria-hidden="true" onClick={() => actions.onTable(table)} className={look} style={style}>{chair}</span>;
  }
  const me = { id: sitter.guest.id, person: sitter.person };
  const name = personName(sitter);
  return (
    <button type="button" tabIndex={-1} data-drop={drop} title={name} aria-label={`${name}, ${table.name}, chair ${chair}`} aria-pressed={samePick(actions.picked, me)}
      onClick={() => actions.onChair(table, chair, me)} onPointerDown={(event) => actions.grab(event, me)}
      className={`${base} cursor-grab aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-danger ${answerLook(sitter.guest)} ${over}`} style={style}>{initials(name)}</button>
  );
}

function FloorArea({ area, box, zoom, moving, chosen, actions, grab, keys }: {
  area: AreaView; box: Box; zoom: number; moving: boolean; chosen: boolean; actions: SeatActions;
  grab: (event: PointerEvent, kind: "area" | "size", id: string, box: Box) => void; keys: (event: KeyboardEvent, kind: "area", id: string, box: Box) => void;
}) {
  const font = Math.min(1.6, Math.max(0.8, 0.62 / zoom));
  return (
    <div onPointerDown={(event) => grab(event, "area", area.id, box)} className={`absolute cursor-move select-none [-webkit-touch-callout:none] ${chosen ? "z-10 touch-none" : ""} ${moving ? "z-20 opacity-80" : ""}`} style={at(box)}>
      {/* Small things stay easy to touch: at least 44 pixels on screen. */}
      <span aria-hidden="true" onClick={() => actions.onArea(area.id)} className="absolute top-1/2 left-1/2 min-h-full min-w-full -translate-1/2" style={{ width: `${44 / zoom}px`, height: `${44 / zoom}px` }} />
      <button type="button" aria-label={`${area.name}, area`} aria-pressed={chosen} onClick={() => actions.onArea(area.id)} onKeyDown={(event) => keys(event, "area", area.id, box)}
        className={`relative grid size-full cursor-move place-content-center overflow-hidden rounded-xl border-2 bg-mist/80 text-center leading-tight font-semibold text-violet-deep ${chosen ? "border-indigo" : "border-violet/40 hover:border-violet"}`}>
        <svg viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true" className="absolute inset-0 size-full"><AreaArt name={area.name} w={box.w} h={box.h} /></svg>
        {box.w >= font * 4 && <span className="relative line-clamp-2 rounded-md bg-white/75 px-1" style={{ fontSize: `${font}rem` }}>{area.name}</span>}
      </button>
      {moving && <span className="absolute -top-1 left-1/2 rounded-full bg-violet-deep px-2 whitespace-nowrap text-ivory" style={{ fontSize: `${0.85 / zoom}rem`, transform: "translate(-50%, -100%)" }}>{box.w} × {box.h} ft</span>}
      {/* The handle keeps its size on screen, whatever the zoom. */}
      {chosen && <span title="Drag to change the size" onPointerDown={(event) => grab(event, "size", area.id, box)} className="absolute right-0 bottom-0 grid size-11 cursor-nwse-resize touch-none place-items-center" style={{ transform: `translate(50%, 50%) scale(${1 / zoom})` }}><span className="size-5 rounded-full border-3 border-indigo bg-white shadow" /></span>}
    </div>
  );
}
