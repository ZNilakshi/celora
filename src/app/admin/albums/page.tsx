import { PlaceTop } from "@/components/account/places";
import { Nothing, Row } from "@/components/admin/parts";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { ALBUM_STAGE_LABELS } from "@/lib/albums";
import { adminAlbums } from "@/server/services/albums";
import { pageAdmin } from "@/server/session";

async function Requests() {
  const albums = await adminAlbums(await pageAdmin());
  if (albums.length === 0) return <Nothing>Nothing yet. Customers who ask for a photo website appear here.</Nothing>;
  return (
    <ul className="grid gap-3">
      {albums.map((album) => (
        <Row key={album.id} href={`/admin/albums/${album.id}`} name={album.customer} side={<>{album.waitsForAnswer && <StatusBadge tone="bad">New message</StatusBadge>}<StatusBadge tone={album.stage === "published" ? "good" : "wait"}>{ALBUM_STAGE_LABELS[album.stage]}</StatusBadge></>}>
          {album.title}, {album.photos} of {album.maxPhotos} photos
        </Row>
      ))}
    </ul>
  );
}

export default function AdminAlbumsPage() {
  return <DataPage><PlaceTop tone="white" title="Photo websites" /><Requests /></DataPage>;
}
