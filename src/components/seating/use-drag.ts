"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type Point = { x: number; y: number };
type Handlers<T> = { move?: (item: T, point: Point) => void; drop: (item: T, over: string | null, point: Point) => void; cancel?: () => void };
const HOLD = 350;
const EDGE = 44;

/**
 * Dragging that works with a mouse and with a finger. A mouse drags at once; a finger presses and holds first, so the page can still scroll.
 * Places to drop on have `data-drop`; boxes that scroll while dragging near their edge have `data-scroll`.
 */
export function useDrag<T>(handlers: Handlers<T>) {
  const [dragging, setDragging] = useState<{ item: T; over: string | null; at: Point } | null>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const latest = useRef(handlers);
  const active = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => { latest.current = handlers; });
  useEffect(() => {
    // Only this keeps the page still under a finger. It has to be there before the finger comes down.
    const still = (event: Event) => { if (active.current && event.cancelable) event.preventDefault(); };
    window.addEventListener("touchmove", still, { passive: false });
    window.addEventListener("contextmenu", still);
    return () => {
      window.removeEventListener("touchmove", still);
      window.removeEventListener("contextmenu", still);
      stop.current?.();
    };
  }, []);

  /** With `now`, a finger does not have to hold first. */
  function start(event: ReactPointerEvent, item: T, now = false) {
    if (event.button !== 0 || !event.isPrimary || stop.current) return;
    event.stopPropagation();
    const mouse = now || event.pointerType === "mouse";
    const from = { x: event.clientX, y: event.clientY };
    let at = from;
    let over: string | null = null;
    let frame = 0;
    const timer = mouse ? undefined : setTimeout(begin, HOLD);

    function show() {
      if (ghost.current) ghost.current.style.transform = `translate(${at.x}px, ${at.y}px)`;
      const found = document.elementFromPoint(at.x, at.y)?.closest<HTMLElement>("[data-drop]")?.dataset.drop ?? null;
      if (found !== over) setDragging({ item, over: found, at });
      over = found;
      latest.current.move?.(item, at);
    }
    function begin() {
      active.current = true;
      setDragging({ item, over: null, at });
      if (!mouse) navigator.vibrate?.(10);
      frame = requestAnimationFrame(scroll);
      show();
    }
    function scroll() {
      const speed = (value: number, low: number, high: number) => (value < low + EDGE ? -9 : value > high - EDGE ? 9 : 0);
      const box = document.elementFromPoint(at.x, at.y)?.closest("[data-scroll]");
      const top = window.scrollY;
      if (box) {
        const edge = box.getBoundingClientRect();
        const old = [box.scrollLeft, box.scrollTop];
        box.scrollBy({ left: speed(at.x, edge.left, edge.right), top: speed(at.y, edge.top, edge.bottom), behavior: "instant" });
        if (box.scrollLeft !== old[0] || box.scrollTop !== old[1]) show();
      }
      window.scrollBy({ top: speed(at.y, 0, window.innerHeight), behavior: "instant" });
      if (window.scrollY !== top) show();
      frame = requestAnimationFrame(scroll);
    }
    function move(next: PointerEvent) {
      if (next.pointerId !== event.pointerId) return;
      at = { x: next.clientX, y: next.clientY };
      const far = Math.hypot(at.x - from.x, at.y - from.y);
      if (!active.current) {
        if (!mouse) { if (far > 10) end(); return; }
        if (far < 5) return;
        begin();
      } else show();
    }
    function end() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("keydown", key);
      document.removeEventListener("selectstart", noSelect);
      active.current = false;
      stop.current = null;
      setDragging(null);
    }
    function up(next: PointerEvent) {
      if (next.pointerId !== event.pointerId) return;
      const dragged = active.current;
      end();
      if (!dragged) return;
      // Letting go is not a tap. Its click comes in the same moment, so a real click right after still works.
      const block = (click: Event) => { click.stopPropagation(); click.preventDefault(); };
      window.addEventListener("click", block, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", block, true), 0);
      latest.current.drop(item, over, at);
    }
    function cancel() {
      const dragged = active.current;
      end();
      if (dragged) latest.current.cancel?.();
    }
    function noSelect(event: Event) { event.preventDefault(); }
    function key(press: KeyboardEvent) { if (press.key === "Escape") cancel(); }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", key);
    document.addEventListener("selectstart", noSelect);
    stop.current = cancel;
  }
  return { start, dragging, ghost, cancel: () => stop.current?.() };
}
