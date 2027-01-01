import type { Metadata } from "next";
import { AlbumDecks } from "@/components/albums/album-decks";
import { ALBUM_PACKAGES, formatLkr } from "@/config/plans";

export const metadata: Metadata = { title: "Photo websites", description: "Your wedding, pre-shoot, newborn or pregnancy photos on a website of their own, made in your theme." };

const steps = [["Look at the examples", "They show what is possible. You do not have to choose one."], ["Tell us your theme", "Make your account, or sign in, and send your request."], ["Follow it on your dashboard", "We contact you and make it. You add your photos and write to us in one place."]];

export default function AlbumsPage() {
  return (
    <div className="page-width py-10 md:py-16">
      <h1 className="text-4xl md:text-6xl">Your photos on a website of their own</h1>
      <p className="mt-3 mb-8 max-w-[60ch]">These are examples, not templates. We make each website in your own theme.</p>
      <AlbumDecks level={2} />
      <section className="mt-14 md:mt-20">
        <h2 className="text-3xl md:text-4xl">How it works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">{steps.map(([title, text], i) => <li key={title}><span aria-hidden="true" className="font-display text-4xl leading-none text-indigo">{i + 1}</span><h3 className="mt-2 text-xl">{title}</h3><p className="mt-1 text-ink-soft">{text}</p></li>)}</ol>
      </section>
      <section className="mt-14 max-w-xl">
        <h2 className="text-3xl md:text-4xl">Wedding album prices</h2>
        <dl className="mt-4 divide-y divide-line border-y border-line">{ALBUM_PACKAGES.map((album) => <div key={album.id} className="flex justify-between gap-4 py-3"><dt>{album.photos} photos</dt><dd className="font-display text-xl text-violet">{formatLkr(album.price)}</dd></div>)}</dl>
        <p className="mt-4">Each website has extra space for more photos, which you look after yourself. For a newborn or pregnancy website, ask us for the price.</p>
      </section>
    </div>
  );
}
