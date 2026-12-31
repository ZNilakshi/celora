"use client";

import { useEffect, useRef, useState } from "react";
import { PauseIcon, PlayIcon } from "@/components/ui/icons";

/** Nothing downloads or plays until the guest taps this button. */
export function MusicButton({ src, playLabel, pauseLabel }: { src: string; playLabel: string; pauseLabel: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, []);

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => setPlaying(false));
    else element.pause();
  }

  return (
    <>
      <audio ref={audio} src={src} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? pauseLabel : playLabel}
        className="fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full bg-(--inv-button) text-(--inv-button-ink) shadow-lg"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </>
  );
}
