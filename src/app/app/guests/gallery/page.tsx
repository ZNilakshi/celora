import { AreaHeader, loadArea, type AreaSearch } from "@/components/area/area";
import { Gallery } from "@/components/guests/gallery";
import { LinksLocked } from "@/components/guests/links-locked";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { formatLkr, GUEST_GALLERY_PRICE, offersGallery } from "@/config/plans";
import { EVENT_KINDS } from "@/lib/event-types";
import { galleryOpen, listMedia } from "@/server/services/gallery";

async function GalleryContent({ searchParams }: { searchParams: AreaSearch }) {
  const { user, space } = await loadArea(searchParams);
  const [open, files] = await Promise.all([galleryOpen(space.event), listMedia(user, space.event.id)]);
  const { group } = EVENT_KINDS[space.event.draft.eventType];
  return (
    <div className="grid grid-cols-1 gap-6">
      <AreaHeader title="Guest gallery" area="guests" space={space} help="Guests share photos and videos from their private link. Other guests see only what you choose to show." />
      {!open && !offersGallery(group) && <Card><p>The guest gallery is not available for this kind of event yet.</p></Card>}
      {!open && offersGallery(group) && (
        <Card className="grid justify-items-start gap-4">
          <h2 className="text-2xl">Add the guest gallery</h2>
          <p>It costs {formatLkr(GUEST_GALLERY_PRICE)}, or is included with the Signature Custom plan. It opens after your payment is approved.</p>
          {space.isOwner ? <ButtonLink href={`/app/pay/${space.main.id}`}>See the payment page</ButtonLink> : <p>Ask the owner of this event to add it.</p>}
        </Card>
      )}
      {open && <LinksLocked space={space} />}
      {(open || files.length > 0) && <Gallery key={space.event.id} eventId={space.event.id} files={files} />}
    </div>
  );
}

export default function GalleryPage({ searchParams }: PageProps<"/app/guests/gallery">) {
  return <DataPage><GalleryContent searchParams={searchParams} /></DataPage>;
}
