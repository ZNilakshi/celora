"use client";

import { useEffect, useRef, useState } from "react";
import { SoundOffIcon, SoundOnIcon } from "@/components/ui/icons";

/** Sent when the guest opens the envelope. Browsers allow sound only after a tap. */
export const OPENED = "invitation-opened";

/** The music starts when the guest opens the envelope. Nothing downloads before that. This button turns it off and on. */
export function MusicButton({ src, playLabel, muteLabel }: { src: string; playLabel: string; muteLabel: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = audio.current!;
    let waiting = false; // it was playing when the guest went to another app
    const play = () => element.play().catch(() => setPlaying(false));
    const look = () => {
      if (document.hidden) { waiting = !element.paused; element.pause(); }
      else if (waiting) { waiting = false; play(); }
    };
    addEventListener(OPENED, play);
    document.addEventListener("visibilitychange", look);
    return () => { removeEventListener(OPENED, play); document.removeEventListener("visibilitychange", look); element.pause(); };
  }, []);

  function toggle() {
    const element = audio.current!;
    if (element.paused) element.play().catch(() => setPlaying(false));
    else element.pause();
  }

  return (
    <>
      <audio ref={audio} src={src} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button
        type="button"
        data-music=""
        onClick={toggle}
        aria-label={playing ? muteLabel : playLabel}
        className="fixed right-4 bottom-4 z-30 grid size-12 place-items-center rounded-full bg-(--inv-button) text-(--inv-button-ink) shadow-lg"
      >
        {playing ? <SoundOnIcon /> : <SoundOffIcon />}
      </button>
    </>
  );
}
