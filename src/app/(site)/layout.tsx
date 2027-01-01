import { siteType } from "@/app/site-type";
import { LOOKS } from "@/components/site/design-hero";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { templates } from "@/generated/templates";
import { DESIGN_CHOICES } from "@/lib/design-choices";

const events = DESIGN_CHOICES.map(({ slug, name, pictures }) => ({ slug, name, tint: LOOKS[slug].tint, picture: templates.find(({ id }) => id === pictures.at(-1))!.thumbnail }));

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${siteType} relative flex min-h-dvh flex-col`}>
      <SiteHeader events={events} />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
