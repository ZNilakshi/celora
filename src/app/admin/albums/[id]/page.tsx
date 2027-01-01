import Link from "next/link";
import { AlbumUpdateForm } from "@/components/albums/album-work";
import { DesignUpdates } from "@/components/design/design-updates";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage, StatusBadge } from "@/components/ui/page";
import { formatLkr } from "@/config/plans";
import { ALBUM_SLUGS, ALBUM_STAGE_LABELS } from "@/lib/albums";
import { whatsappLink } from "@/lib/whatsapp";
import { orNotFound } from "@/server/page-data";
import { adminAlbum } from "@/server/services/albums";
import { pageAdmin } from "@/server/session";

async function AlbumWork({ params }: Pick<PageProps<"/admin/albums/[id]">, "params">) {
  const album = await orNotFound(adminAlbum(await pageAdmin(), (await params).id));
  const { customer } = album;
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <div className="grid grid-cols-1 content-start gap-6">
        <div>
          <Link href="/admin/albums" className="flex min-h-11 items-center underline underline-offset-4">All photo websites</Link>
          <StatusBadge tone={album.stage === "published" ? "good" : "wait"}>{ALBUM_STAGE_LABELS[album.stage]}</StatusBadge>
          <h1 className="mt-3 text-4xl">{album.title}</h1>
          <p>{album.maxPhotos} photos, {album.price ? formatLkr(album.price) : "price to agree with the customer"}</p>
          {album.websiteUrl && <a href={album.websiteUrl} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center wrap-anywhere underline underline-offset-4">{album.websiteUrl}</a>}
        </div>
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">Customer</h2>
          <p className="wrap-anywhere">{[customer.name, `+${customer.phone}`, customer.email].filter(Boolean).join(", ")}</p>
          <div className="flex flex-wrap gap-2"><a href={`tel:+${customer.phone}`} className={buttonClass("secondary")}>Call</a><a href={whatsappLink(`Hello ${customer.name}, this is WedVibe about your photo website.`, customer.phone)} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>Message on WhatsApp</a></div>
        </Card>
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">Photos</h2>
          <p>{album.photos.length} of {album.maxPhotos} photos added</p>
          {album.photos.length > 0 && <>
            <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {album.photos.map((id, i) => (
                <li key={id}><a href={`/api/albums/photos/${id}`} target="_blank" rel="noopener" className="block">
                  {/* eslint-disable-next-line @next/next/no-img-element -- private file, must not go through the image cache */}
                  <img src={`/api/albums/photos/${id}?small`} alt={`Photo ${i + 1}`} loading="lazy" className="aspect-square w-full bg-line/40 object-cover" />
                </a></li>
              ))}
            </ul>
            <a href={`/api/admin/albums/${album.id}`} download className={buttonClass("secondary", "justify-self-start")}>Download all photos</a>
          </>}
        </Card>
        <Card className="grid grid-cols-1 gap-4">
          <h2 className="text-2xl">Make the website</h2>
          {album.folder ? <>
            <p>The folder <strong className="wrap-anywhere">templates/photo-websites/{album.code}</strong> is ready to work on. Change the names, dates and text in words.ts, and the layout and colours in Site.tsx.</p>
            <a href={`/photo-preview/${album.id}`} target="_blank" rel="noopener" className={buttonClass("secondary", "justify-self-start")}>Preview the website</a>
            {album.photos.length === 0 && <p>Sample photos fill the places until the customer adds photos.</p>}
            <p>{album.folder.ready ? "To publish it, choose Published in Send an update." : "When the words are right, set ready to true in words.ts. Then you can publish it."}</p>
          </> : <>
            <p>On the computer with the website&apos;s code, run this. It makes a folder with a website to start from, and the customer&apos;s photos appear in it.</p>
            <code className="block bg-white p-4 wrap-anywhere select-all">npm run new-photo-website -- {album.code} {album.kind}</code>
            <p>The last word can also be {ALBUM_SLUGS.filter((slug) => slug !== album.kind).join(", ")}.</p>
          </>}
        </Card>
      </div>
      <div className="grid grid-cols-1 content-start gap-6">
        <Card className="grid grid-cols-1 gap-4"><h2 className="text-2xl">Send an update</h2><AlbumUpdateForm albumId={album.id} stage={album.stage} websiteUrl={album.websiteUrl} address={album.folder?.address} /></Card>
        <section><h2 className="mb-3 text-2xl">All messages</h2><DesignUpdates updates={album.updates} customer={customer.name} /></section>
      </div>
    </div>
  );
}

export default function AdminAlbumPage({ params }: PageProps<"/admin/albums/[id]">) {
  return <DataPage><AlbumWork params={params} /></DataPage>;
}
