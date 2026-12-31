"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { callApi } from "@/lib/api-client";
import { TOUR } from "@/lib/help";

/** A short walk through the main pages. The step is in the address, so Back works too. */
export function Tour() {
  const router = useRouter();
  const path = usePathname();
  const search = useSearchParams();
  const step = Number(search.get("tour"));
  const heading = useRef<HTMLHeadingElement>(null);
  const stop = TOUR[step - 1];
  const here = stop && path === stop.href;
  useEffect(() => { if (here) heading.current?.focus({ preventScroll: true }); }, [here, step]);
  if (!here) return null;
  const go = (next: number) => router.push(`${TOUR[next - 1].href}?tour=${next}`);
  const finish = () => {
    // Not saving this only means the tour is offered again.
    callApi("/api/account/tour", "POST").catch(() => {}).finally(() => { router.push("/app"); router.refresh(); });
  };
  return (
    <aside aria-label="Tour" className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md gap-3 border-2 border-indigo bg-paper p-5 shadow-2xl md:right-8 md:bottom-8 md:left-auto print:hidden">
      <p className="text-ink-soft">{step} of {TOUR.length}</p>
      <h2 ref={heading} tabIndex={-1} className="text-2xl outline-none">{stop.title}</h2>
      <p>{stop.text}</p>
      <div className="flex flex-wrap items-center gap-2">
        {step < TOUR.length ? <Button onClick={() => go(step + 1)}>Next</Button> : <Button onClick={finish}>Finish</Button>}
        {step > 1 && <Button variant="secondary" onClick={() => go(step - 1)}>Back</Button>}
        {step < TOUR.length && <Button variant="quiet" onClick={finish}>Skip the tour</Button>}
      </div>
    </aside>
  );
}

export function SkipTourButton() {
  const router = useRouter();
  return <Button variant="quiet" onClick={() => callApi("/api/account/tour", "POST").catch(() => {}).finally(() => router.refresh())}>No, thank you</Button>;
}
