"use client";

import { useState } from "react";
import { PauseIcon, PlayMark } from "@/components/ui/icons";
import { Clips, type ClipFile } from "./clips";
import ceremony from "./moments/ceremony.jpg";
import ring from "./moments/ring.jpg";
import toast from "./moments/toast.jpg";

const CLIPS: ClipFile[] = [{ name: "ceremony", picture: ceremony, at: "object-[64%_50%]" }, { name: "ring", picture: ring }, { name: "toast", picture: toast }];

/** One wide video from side to side, with a few words on it. */
export function Moments() {
  const [moving, setMoving] = useState(true);
  return (
    <section className="relative isolate flex min-h-[30rem] items-end overflow-hidden md:min-h-[40rem]">
      <div aria-hidden="true" className="absolute inset-0 -z-10"><Clips files={CLIPS} moving={moving} /><div className="absolute inset-0 bg-linear-to-t from-[#1f2018]/80 via-[#1f2018]/35 to-[#1f2018]/5" /></div>
      <div className="page-width pt-40 pb-12 text-white md:pb-20">
        <h2 className="max-w-[12ch] text-5xl text-balance md:text-7xl">Enjoy the day. We count the replies.</h2>
        <p className="mt-4 max-w-[30ch] text-lg md:text-xl">Guests open your link and tap Yes. You see who is coming.</p>
      </div>
      <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Stop the videos" : "Play the videos"} className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/85 text-violet motion-reduce:hidden">{moving ? <PauseIcon /> : <PlayMark />}</button>
    </section>
  );
}
