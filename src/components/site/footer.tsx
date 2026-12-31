import Link from "next/link";
import { site } from "@/config/site";
import { whatsappLink } from "@/lib/whatsapp";

const links = [
  ["Designs", "/designs"],
  ["Photo websites", "/albums"],
  ["Plans", "/plans"],
  ["Terms", "/terms"],
  ["Privacy", "/privacy"],
  ["Refunds", "/refunds"],
] as const;

export function SiteFooter() {
  const item = "flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline";
  return (
    <footer className="bg-violet-deep text-ivory">
      <div className="page-width grid gap-6 py-10 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="font-display text-2xl">WedVibe</p>
          <p className="text-ivory/80">Made by {site.company}, {site.country}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
          {links.map(([label, href]) => <Link key={href} href={href} className={item}>{label}</Link>)}
          {site.whatsappNumber && (
            <a className={item} href={whatsappLink("Hello WedVibe, I have a question.", site.whatsappNumber)}>WhatsApp us</a>
          )}
          {site.email && <a className={item} href={`mailto:${site.email}`}>Email us</a>}
        </nav>
      </div>
    </footer>
  );
}
