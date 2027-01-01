import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";
import white from "@/components/site/flowers/cream.webp";
import { Cutout } from "@/components/site/scene";

/** A page with one form: the words on a soft colour with a tulip, and the form on white beside them. On phones the form is below the words. */
export function FormPage({ title, text, tint = "#e4e9ea", tulip = white, art, after, children }: {
  title: string; text?: string; /** The ground. */ tint?: string; tulip?: StaticImageData; /** Stands below the words, in place of the tulip. */ art?: ReactNode; /** Below the words on computers, and below the form on phones. */ after?: ReactNode; /** The form, in a Card. */ children: ReactNode;
}) {
  return (
    <div style={{ backgroundColor: tint }} className="under-bar relative isolate overflow-clip transition-colors duration-700">
      <div className="page-width grid content-start gap-x-16 gap-y-7 pt-[calc(var(--bar)+1.5rem)] pb-16 md:pt-[calc(var(--bar)+3rem)] md:pb-24 lg:min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        {/* On phones these two are parts of the page, with the form between them. On computers they stay beside a long form. */}
        <div className="max-lg:contents lg:sticky lg:top-[calc(var(--bar)+1rem)] lg:self-start">
          <div className={`text-violet-deep ${art ? "" : "max-lg:min-h-36 max-lg:pr-[34%]"}`}>
          <h1 className="text-[clamp(2.5rem,5.6vw,5rem)] leading-none!">{title}</h1>
          {text && <p className="mt-4 max-w-[40ch] md:text-lg">{text}</p>}
          {art}
        </div>
          {after && <div className="order-3 text-violet-deep lg:mt-9">{after}</div>}
        </div>
        <div className="order-2 *:first:mt-0">{children}</div>
      </div>
      {!art && <Cutout photo={tulip} flip sizes="(min-width: 1024px) 22rem, 40vw" className="top-[4.5rem] -right-[8%] -z-10 w-[40%] max-w-[13rem] lg:top-auto lg:right-auto lg:-bottom-28 lg:left-[16%] lg:w-[21rem] lg:max-w-none" />}
    </div>
  );
}
