import Link from "next/link";
import { SignOutButton } from "@/components/account/auth-forms";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DataPage } from "@/components/ui/page";
import { pageUser } from "@/server/session";

async function Account() {
  const user = await pageUser();
  return (
    <div className="mx-auto grid max-w-lg gap-6">
      <h1 className="text-4xl">Account</h1>
      <Card>
        <dl className="grid gap-4">
          {[["Name", user.name], ["Email", user.email], ["Phone", user.phone && `+${user.phone}`]].map(([term, detail]) => (
            <div key={term}><dt className="text-ink-soft">{term}</dt><dd className="font-semibold wrap-break-word">{detail || "Not added"}</dd></div>
          ))}
        </dl>
      </Card>
      <nav aria-label="Account" className="divide-y divide-line border-y border-line">
        {[["/app/pay", "Payments and plan"], ["/app/members", "Members"], ["/app/help", "Help and support"]].map(([href, label]) => (
          <Link key={href} href={href} className="flex min-h-14 items-center justify-between font-semibold text-violet">{label}<span aria-hidden="true">›</span></Link>
        ))}
      </nav>
      <div className="flex flex-wrap gap-3">
        <SignOutButton />
        <ButtonLink href="/forgot" variant="quiet">Change my password</ButtonLink>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return <DataPage><Account /></DataPage>;
}
