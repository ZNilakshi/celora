import Link from "next/link";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { ALBUM_STAGE_LABELS } from "@/lib/albums";
import { formatDate } from "@/lib/invitation";
import { adminAlbums } from "@/server/services/albums";
import { pageAdmin } from "@/server/session";

async function Requests() {
  const albums = await adminAlbums(await pageAdmin());
  if (albums.length === 0) return <p className="mt-5">Nothing yet. Customers who ask for a photo website appear here.</p>;
  return (
    <ul className="mt-5 grid gap-3">
      {albums.map((album) => (
        <li key={album.id}>
          <Link href={`/admin/albums/${album.id}`} className="grid gap-x-6 gap-y-2 border border-line bg-paper px-5 py-4 hover:border-violet sm:grid-cols-[1fr_auto] sm:items-center">
            <span className="min-w-0"><strong className="block wrap-break-word">{album.customer}</strong><span className="text-ink-soft">{album.title}, asked on {formatDate(album.at, "en", { day: "numeric", month: "short", year: "numeric" })}</span></span>
            <span className="flex flex-wrap items-center gap-2"><span>{album.photos} of {album.maxPhotos} photos</span>{album.waitsForAnswer && <StatusBadge tone="bad">New message</StatusBadge>}<StatusBadge tone={album.stage === "published" ? "good" : "wait"}>{ALBUM_STAGE_LABELS[album.stage]}</StatusBadge></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function AdminAlbumsPage() {
  return <DataPage><h1 className="text-4xl">Photo websites</h1><Requests /></DataPage>;
}
