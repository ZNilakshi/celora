import { siteType } from "@/app/site-type";
import { LOOKS } from "@/components/site/design-hero";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { ToTop } from "@/components/site/to-top";
import { WhatsAppFloat } from "@/components/ui/whatsapp";
import { templates } from "@/generated/templates";
import { DESIGN_CHOICES } from "@/lib/design-choices";
import { currentUser } from "@/server/session";

const events = DESIGN_CHOICES.map(({ slug, name, pictures }) => ({ slug, name, tint: LOOKS[slug].tint, picture: templates.find(({ id }) => id === pictures.at(-1))!.thumbnail }));

/** Who is signed in, for the header. The page does not wait for it. */
async function member() {
  const user = await currentUser();
  return user && { name: user.name, email: user.email, admin: user.role === "admin" };
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${siteType} relative flex min-h-dvh flex-col`}>
      <SiteHeader events={events} member={member()} />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <ToTop />
      <WhatsAppFloat className="bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-7" />
    </div>
  );
}
