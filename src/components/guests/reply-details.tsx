"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { mealText, type GuestView } from "@/lib/guests";
import { formatDate } from "@/lib/invitation";

/** What the guest entered: how many, their names and their message. */
export function ReplyDetails({ invite, seats }: { invite: GuestView["invites"][number]; seats: number }) {
  if (!invite.answer) return null;
  return (
    <div className="grid grid-cols-1 gap-1 wrap-anywhere">
      {invite.answer !== "decline" && <p>{invite.attending} of {seats} {seats === 1 ? "seat" : "seats"}</p>}
      {invite.attendees.length > 0 && <p><span className="font-semibold">Names:</span> {invite.attendees.join(", ")}</p>}
      {mealText(invite.meals) && <p><span className="font-semibold">Meals:</span> {mealText(invite.meals)}</p>}
      {invite.message && <p><span className="font-semibold">Message:</span> “{invite.message}”</p>}
      {invite.repliedAt && <p className="text-ink-soft">{invite.repliedBy === "host" ? "Recorded by you or a helper" : "Replied"} on {formatDate(invite.repliedAt, "en", { day: "numeric", month: "long" })}</p>}
    </div>
  );
}

/** Shows new replies when the host comes back to a page that was left open. */
export function useFreshReplies() {
  const router = useRouter();
  useEffect(() => {
    let last = 0;
    const refresh = () => {
      // Coming back to a tab can send both events.
      if (document.visibilityState !== "visible" || Date.now() - last < 1000) return;
      last = Date.now();
      router.refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);
}
