import { UpdatePicture } from "@/components/design/design-progress";
import type { DesignUpdate } from "@/lib/design";
import { formatDate } from "@/lib/invitation";

export function DesignUpdates({ updates, customer }: { updates: DesignUpdate[]; /** The word for the customer: "You", or their name for admins. */ customer: string }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {updates.map((update) => (
        <li key={update.id} className="grid grid-cols-1 gap-2 py-4">
          <p className="text-ink-soft"><strong className="text-ink">{update.by === "team" ? "WedVibe team" : customer}</strong>, {formatDate(update.at, "en", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })}</p>
          <p className="wrap-anywhere whitespace-pre-line">{update.text}</p>
          <UpdatePicture update={update} className="max-h-[32rem] max-w-full border border-line" />
        </li>
      ))}
    </ul>
  );
}
