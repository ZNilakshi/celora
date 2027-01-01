import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DesignGallery } from "@/components/site/design-gallery";
import { DesignRequestButton } from "@/components/site/design-request";
import { Card } from "@/components/ui/card";
import { templates } from "@/generated/templates";
import { DESIGN_CHOICES } from "@/lib/design-choices";

export const generateStaticParams = () => DESIGN_CHOICES.map(({ slug }) => ({ kind: slug }));

const find = (kind: string) => DESIGN_CHOICES.find(({ slug }) => slug === kind);

export async function generateMetadata({ params }: PageProps<"/designs/[kind]">): Promise<Metadata> {
  const choice = find((await params).kind);
  return choice ? { title: choice.title, description: "See each invitation design in a live phone preview." } : { title: "Not found" };
}

/** The designs for one answer to "What are you looking for?". */
export default async function DesignKindPage({ params }: PageProps<"/designs/[kind]">) {
  const choice = find((await params).kind);
  if (!choice) notFound();
  return (
    <div className="page-width py-6 md:py-12">
      <Link href="/designs" className="inline-flex min-h-11 items-center gap-2 font-semibold text-violet underline-offset-4 hover:underline">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[1.7]"><path d="M20 12H5M11 6l-6 6 6 6" /></svg>
        Choose another event
      </Link>
      <div className="mt-3 mb-5 text-center md:mb-10">
        <h1 className="text-4xl text-balance md:text-6xl">{choice.title}</h1>
        <p className="mx-auto mt-3 max-w-[44ch]">{choice.text ?? "Swipe to see them, and tap Preview to look inside. You can change your design later."}</p>
      </div>
      <DesignGallery templates={templates} events={choice.events} />
      <Card className="mt-16 grid max-w-3xl justify-items-start gap-3">
        <h2 className="text-2xl">Want a design of your own?</h2>
        <p>We can create a different design for your wedding, birthday, corporate event or baby shower. Tell us your idea, and we will contact you soon.</p>
        <DesignRequestButton />
      </Card>
    </div>
  );
}
