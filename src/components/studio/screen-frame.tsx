"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type Screen = "phone" | "computer";

/** The size of a usual laptop screen. The page is drawn at this size, then made small enough to fit. */
const WIDTH = 1280, HEIGHT = 800;

/** A phone or a computer around a live page. The page itself stays loaded when the screen changes. */
export function ScreenFrame({ screen, children }: { screen: Screen; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const computer = screen === "computer";

  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div className={computer ? "mx-3 rounded-xl bg-[#2b1114] p-1.5 shadow-xl md:mx-0 md:rounded-2xl md:p-2.5" : "min-h-0 w-full flex-1 md:mx-auto md:w-[23rem] md:rounded-[2.75rem] md:bg-[#2b1114] md:p-2.5"}>
      <div ref={box} className={`overflow-hidden bg-white ${computer ? "rounded-lg" : "size-full md:rounded-[2.2rem]"}`} style={computer ? { height: (width * HEIGHT) / WIDTH } : undefined}>
        <div className={computer ? "origin-top-left" : "size-full"} style={computer ? { width: WIDTH, height: HEIGHT, transform: `scale(${width / WIDTH})` } : undefined}>{children}</div>
      </div>
    </div>
  );
}
