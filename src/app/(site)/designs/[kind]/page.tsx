import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DesignGallery } from "@/components/site/design-gallery";
import { DesignPage } from "@/components/site/design-hero";
import { DesignRequestButton } from "@/components/site/design-request";
import { WhatsAppUs } from "@/components/ui/whatsapp";
import { CUSTOM_DESIGN_PLANS } from "@/config/plans";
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
  // "Show me all" has every kind, so the form asks.
  const planId = choice.slug === "all" ? undefined : CUSTOM_DESIGN_PLANS.find((plan) => plan.group === choice.groups[0] && !plan.retired)?.id;
  return (
    <DesignPage look={choice.slug} name={choice.name} title={choice.title} text={choice.text}>
      <aside aria-label="Your own design" className="relative mb-10 grid gap-5 rounded-3xl bg-(--butter) p-6 text-violet-deep md:mb-14 md:flex md:items-center md:justify-between md:gap-10 md:px-12 md:py-10">
        <div>
          <p className="font-display text-[2rem] leading-[1.05] tracking-tight text-balance md:text-5xl">Want a design of your own?</p>
          <p className="mt-2.5 md:mt-3 md:text-lg">We make one only for you, and we will contact you soon.</p>
        </div>
        <div className="grid shrink-0 gap-3 md:*:min-h-15 md:*:px-10 md:*:text-lg"><DesignRequestButton variant="primary" planId={planId} /><WhatsAppUs message="Hello Celora, I would like a design of my own. My idea: ">WhatsApp us</WhatsAppUs></div>
      </aside>
      <DesignGallery key={choice.slug} look={choice.slug} title={choice.title} designs={designs} />
    </DesignPage>
  );
}
