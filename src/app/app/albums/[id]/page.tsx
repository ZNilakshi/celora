import Link from "next/link";
import { AlbumChat, AlbumPhotos } from "@/components/albums/album-work";
import { buttonClass } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { formatLkr } from "@/config/plans";
import { ALBUM_NEWS, ALBUM_NEXT, ALBUM_STAGES, ALBUM_STEPS } from "@/lib/albums";
import { orNotFound } from "@/server/page-data";
import { myAlbum } from "@/server/services/albums";
import { pageUser } from "@/server/session";

async function PhotoWebsite({ params }: Pick<PageProps<"/app/albums/[id]">, "params">) {
  const album = await orNotFound(myAlbum(await pageUser(), (await params).id));
  const step = ALBUM_STAGES.indexOf(album.stage);
  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <Link href="/app" className="inline-flex min-h-11 items-center underline underline-offset-4">Back to Home</Link>
        <h1 className="text-4xl md:text-5xl">{album.title}</h1>
        <p className="mt-2">{album.maxPhotos} photos{album.price ? `, ${formatLkr(album.price)}` : ""}</p>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[22rem_1fr]">
        <Card className="grid grid-cols-1 gap-5">
          <h2 className="text-2xl">Progress</h2>
          <ol className="grid grid-cols-4 gap-2" aria-label="Website progress">
            {ALBUM_STEPS.map((label, i) => <li key={label} aria-current={i === step ? "step" : undefined} className={`border-t-4 pt-2 text-sm leading-snug ${i <= step ? "border-violet font-semibold" : "border-line text-ink-soft"}`}>{label}</li>)}
          </ol>
          <p>{ALBUM_NEWS[album.stage]}</p>
          {album.stage === "published" && album.websiteUrl && <a href={album.websiteUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "justify-self-start")}>Open your website</a>}
          <div className="border-t border-line pt-4">
            <h3 className="text-xl">What happens next</h3>
            <ol className="mt-2 grid list-decimal gap-2 pl-5">{ALBUM_NEXT[album.stage].map((line) => <li key={line}>{line}</li>)}</ol>
          </div>
        </Card>
        <div className="grid grid-cols-1 gap-6">
          <Card className="grid grid-cols-1 gap-4"><h2 className="text-2xl">Your photos</h2><AlbumPhotos albumId={album.id} photos={album.photos} max={album.maxPhotos} locked={album.stage === "published"} /></Card>
          <Card className="grid grid-cols-1 gap-5"><h2 className="text-2xl">Messages with our team</h2><AlbumChat albumId={album.id} updates={album.updates} /></Card>
        </div>
      </div>
    </div>
  );
}

export default function PhotoWebsitePage({ params }: PageProps<"/app/albums/[id]">) {
  return <DataPage><PhotoWebsite params={params} /></DataPage>;
}
