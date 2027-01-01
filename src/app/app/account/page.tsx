import Link from "next/link";
import { SignOutButton } from "@/components/account/auth-forms";
import { Flower } from "@/components/account/flower";
import { Arrow } from "@/components/ui/arrow";
import { DataPage } from "@/components/ui/page";
import { pageUser } from "@/server/session";

async function Account() {
  const user = await pageUser();
  const links: [string, string, string][] = user.role === "admin"
    ? [["Admin", "Payments, designs and customers", "/admin"], ["Password", "Choose a new one", "/forgot"]]
    : [["Payments and plan", "Your plan and bank slips", "/app/pay"], ["Family", "People who help you", "/app/members"], ["Help", "Steps for every page, and our team", "/app/help"], ["Password", "Choose a new one", "/forgot"]];
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-16">
      <section className="relative isolate flex min-h-96 flex-col overflow-hidden rounded-[2rem] bg-[#fbeebb] p-7 md:min-h-136 md:p-10">
        <Flower kind="bouquet" className="absolute -right-10 -bottom-24 -z-10 h-88 md:-right-6 md:-bottom-28 md:h-120" />
        <h1 className="font-sans! text-base! tracking-normal! text-ink-soft">Account</h1>
        <p className="mt-2 font-display text-[clamp(2.75rem,6vw,4.5rem)] leading-none wrap-anywhere">{user.name}</p>
        <p className="mt-5 max-w-60 wrap-anywhere">{user.email}{user.phone && <><br />+{user.phone}</>}</p>
      </section>
      <div className="grid content-center justify-items-start gap-8">
        <nav aria-label="Account" className="w-full divide-y divide-line border-y border-line">
          {links.map(([label, text, href]) => (
            <Link key={href} href={href} className="group flex items-center justify-between gap-4 py-5"><span><span className="block font-display text-2xl md:text-3xl">{label}</span><span className="text-ink-soft">{text}</span></span><Arrow tone="line" /></Link>
          ))}
        </nav>
        <SignOutButton />
      </div>
    </div>
  );
}

export default function AccountPage() {
  return <DataPage><Account /></DataPage>;
}
