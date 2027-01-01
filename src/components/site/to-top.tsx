"use client";

import { useEffect, useState } from "react";
import { Arrow } from "@/components/ui/arrow";

/** Goes back to the top. It comes when the visitor is more than one screen down. */
export function ToTop() {
  const [far, setFar] = useState(false);
  useEffect(() => {
    const look = () => setFar(scrollY > innerHeight);
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);
  return (
    <button type="button" aria-label="Back to the top" onClick={() => scrollTo({ top: 0 })} className={`group fixed right-4.5 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+4rem)] z-20 rounded-full shadow-[0_0.6rem_1.4rem_-0.4rem_rgb(30_38_14/0.6)] transition-[opacity,translate,visibility] duration-300 motion-reduce:transition-none md:right-7.5 md:bottom-26 print:hidden ${far ? "" : "invisible translate-y-4 opacity-0"}`}>
      <Arrow to="up" className="size-12 md:size-14" />
    </button>
  );
}
