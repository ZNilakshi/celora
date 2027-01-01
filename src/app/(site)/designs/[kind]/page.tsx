import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignGallery } from "@/components/site/design-gallery";
import { DesignPage } from "@/components/site/design-hero";
import { DesignRequestButton } from "@/components/site/design-request";
import pale from "@/components/site/flowers/pink.webp";
import { Cutout } from "@/components/site/scene";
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
  const designs = choice.groups.flatMap((group) => templates.filter(({ category }) => category === group));
  return (
    <>
      <DesignPage look={choice.slug} name={choice.name} title={choice.title} text={choice.text}>
        <DesignGallery key={choice.slug} look={choice.slug} title={choice.title} designs={designs} />
      </DesignPage>
      {/* A short row ends with a card that says the same. */}
      {designs.length > 3 && <section className="relative isolate overflow-hidden bg-(--dew)">
        <Cutout photo={pale} sizes="(min-width: 768px) 22rem, 45vw" className="top-8 -right-[6%] -z-10 w-[42%] max-w-[22rem] md:top-6 md:right-[10%]" />
        <div className="page-width grid justify-items-start gap-4 py-14 text-violet-deep md:py-24">
          <h2 className="max-w-[9ch] text-4xl md:max-w-[12ch] md:text-6xl">Want a design of your own?</h2>
          <p className="max-w-[24ch] md:max-w-[44ch] md:text-lg">We can create a different design for your wedding, birthday, corporate event or baby shower. Tell us your idea, and we will contact you soon.</p>
          <DesignRequestButton />
        </div>
      </section>}
    </>
  );
}
