import { ButtonLink } from "@/components/ui/button";
import type { Workspace } from "@/server/services/access";

/** Says why there are no links yet, and what to do about it. */
export function LinksLocked({ space }: { space: Workspace }) {
  if (space.event.status === "published") return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border border-indigo bg-paper p-5">
      <p>You can add guests now. Their private links open after the invitation is published.</p>
      {space.isOwner && <ButtonLink href={`/app/pay/${space.main.id}`} variant="secondary">Pay and publish</ButtonLink>}
    </div>
  );
}
