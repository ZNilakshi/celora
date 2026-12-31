"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { UpdatePicture } from "@/components/design/design-progress";
import type { DesignUpdate } from "@/lib/design";
import { formatDate } from "@/lib/invitation";

/** The customer's conversation with the team. Oldest first, like any chat. */
export function ChatList({ updates }: { /** Newest first. */ updates: DesignUpdate[] }) {
  const router = useRouter();
  // New messages arrive while the page is open. What is being typed stays.
  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 20_000);
    return () => clearInterval(timer);
  }, [router]);
  return (
    <ul aria-label="Messages" className="grid grid-cols-1 gap-3">
      {[...updates].reverse().map((update) => {
        const mine = update.by === "customer";
        return (
          <li key={update.id} className={`grid max-w-[88%] gap-2 px-4 py-3 ${mine ? "justify-self-end bg-mist" : "justify-self-start border border-line bg-white"}`}>
            <p className="text-sm text-ink-soft"><strong className="text-ink">{mine ? "You" : "WedVibe team"}</strong>, {formatDate(update.at, "en", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</p>
            <p className="wrap-anywhere whitespace-pre-line">{update.text}</p>
            <UpdatePicture update={update} className="max-h-96 max-w-full " />
          </li>
        );
      })}
    </ul>
  );
}
