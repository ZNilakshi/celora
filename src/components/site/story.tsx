"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { buttonClass } from "@/components/ui/button";
import { PauseIcon, PlayMark } from "@/components/ui/icons";
import { Clips, type ClipFile } from "./clips";
import tulips from "./flowers/bouquet.webp";
import garden from "./moments/garden.jpg";
import mali from "./moments/mali.jpg";
import ruvi from "./moments/ruvi.jpg";
import { Cutout } from "./scene";

/** One for each of the words. */
const CLIPS: ClipFile[] = [{ name: "garden", picture: garden, at: "object-center md:object-[35%_50%]" }, { name: "ruvi", picture: ruvi, at: "object-bottom scale-[1.035]", oneSize: true }, { name: "mali", picture: mali, at: "object-bottom scale-[1.035]", oneSize: true }];
const WORDS = [
  { word: "Invite", line: "everyone by name.", text: "Make an online invitation for your wedding or party." },
  { word: "Share", line: "one link on WhatsApp.", text: "Programme, map and countdown are all inside." },
  { word: "Reply", line: "in one tap.", text: "Guests say yes, and you see who is coming." },
];
const fade = "transition-opacity duration-700 motion-reduce:transition-none";

/**
 * The top of the home page: one large video at a time, and no photos (the owner's wish). Each video has its word. They follow each other by themselves,
 * and scrolling goes to the next one too. The button stays in its place. How long it stays on the screen is in globals.css, under .story.
 */
export function Story() {
  const root = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(0);
  const [moving, setMoving] = useState(true);

  useEffect(() => {
    let part = 0;
    const look = () => {
      const way = root.current!.offsetHeight - innerHeight;
      const done = way < 50 ? 0 : -root.current!.getBoundingClientRect().top / way;
      const now = Math.min(WORDS.length - 1, Math.max(0, Math.floor(done * WORDS.length)));
      if (now !== part) setShown(part = now);
    };
    look();
    addEventListener("scroll", look, { passive: true });
    addEventListener("resize", look);
    return () => { removeEventListener("scroll", look); removeEventListener("resize", look); };
  }, []);

  return (
    <section ref={root} className="story under-bar">
      <div className="story-stage">
        <div aria-hidden="true" className="story-picture">
          <Clips files={CLIPS} moving={moving} shown={shown} onShow={setShown} />
        </div>
        <div aria-hidden="true" className="story-flowers"><Cutout photo={tulips} className="inset-x-0 bottom-0" sizes="(min-width: 768px) 18vw, 34vw" /></div>
        <div className="story-words">
          <div className="grid">
            {WORDS.map(({ word, line, text }, i) => {
              const Title = i === 0 ? "h1" : "p";
              return (
                <div key={word} aria-hidden={i > 0 && i !== shown ? true : undefined} className={`[grid-area:1/1] ${fade} ${i === shown ? "" : "opacity-0"}`}>
                  <Title>
                    <span className="poster-word story-word text-(--sun) md:text-violet-deep" style={{ "--letters": word.length } as CSSProperties}>{word}</span>{" "}
                    <span className="story-line mt-3 block font-display leading-tight tracking-tight md:mt-6">{line}</span>
                  </Title>
                  <p className="mt-2 max-w-[34ch] text-lg md:mt-5 md:max-w-[min(34ch,var(--room))] md:text-2xl">{text}</p>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex items-center gap-6 md:mt-8 md:gap-8">
            <Link href="/designs" className={buttonClass("primary", "px-5! sm:px-8! md:min-h-14 md:px-10! md:text-lg")}>Choose a design</Link>
            {/* Which of the three videos this is. */}
            <span aria-hidden="true" className="flex items-center gap-2 motion-reduce:hidden">
              {WORDS.map(({ word }, i) => <span key={word} className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${i === shown ? "w-10 bg-(--sun) md:bg-violet-deep" : "w-3 bg-ink/20"}`} />)}
            </span>
          </div>
        </div>
        <button type="button" onClick={() => setMoving(!moving)} aria-label={moving ? "Stop the top videos" : "Play the top videos"} className={"story-stop grid size-11 place-items-center rounded-full bg-white/85 text-violet motion-reduce:hidden"}>{moving ? <PauseIcon /> : <PlayMark />}</button>
      </div>
    </section>
  );
}
