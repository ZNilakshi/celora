import { OpenPreview } from "@/components/design/open-preview";

/** A small live picture of the design. The button opens it at full size. */
export function DesignFrame({ eventId, version }: { eventId: string; /** Changes when the design changes, so the frame loads again. */ version: string }) {
  const src = `/design-preview/${eventId}`;
  return (
    <div className="grid justify-items-start gap-4">
      <div aria-hidden="true" className="h-95 w-48 overflow-hidden rounded-[2.1rem] border-6 border-[#2b261b] bg-white">
        <iframe key={version} src={`${src}?cover=1`} title="" tabIndex={-1} loading="lazy" className="pointer-events-none h-[47.5rem] w-[22.5rem] origin-top-left scale-50 border-0" />
      </div>
      <OpenPreview src={src} />
    </div>
  );
}
