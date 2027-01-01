import { Suspense, type ReactNode } from "react";

/** A dashboard page that shows its frame at once and its content when the data is ready. */
export function DataPage({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <main className={`dashboard page-width relative isolate py-6 md:py-10 ${className}`}>
      <Suspense fallback={<div role="status" className="grid gap-4"><span className="sr-only">Loading…</span><div className="h-10 w-2/3 rounded-2xl bg-line/60" /><div className="h-48 rounded-3xl bg-line/40" /></div>}>{children}</Suspense>
    </main>
  );
}

export function StatusBadge({ tone, children }: { tone: "good" | "wait" | "bad" | "plain"; children: ReactNode }) {
  const tones = {
    good: "bg-violet text-ivory",
    wait: "bg-[#fff0d6] text-[#6b4300]",
    bad: "bg-[#f7e1df] text-danger",
    plain: "bg-line/60 text-ink",
  };
  return <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${tones[tone]}`}>{children}</span>;
}
