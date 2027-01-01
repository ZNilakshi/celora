import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { siteType } from "@/app/site-type";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/ui/logo";
import { adminOverview } from "@/server/services/admin";
import { pageAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

/** Each page and each request checks the admin role again; hiding the menu is not the protection. */
async function Menu() {
  const { waiting, designs, albums, messages } = await adminOverview(await pageAdmin());
  return <AdminNav todo={{ payments: waiting, designs, albums, messages }} />;
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className={`${siteType} dash flex min-h-dvh overflow-x-clip flex-col`}>
      <header className="flex min-h-16 items-center justify-between gap-4 px-5 md:min-h-24 md:px-8 print:hidden">
        <Link href="/admin" className="flex min-h-11 items-center gap-3"><Logo className="h-9 md:h-11" /><span className="text-ink-soft">Admin</span></Link>
        <Link href="/app/account" className="flex min-h-11 items-center gap-2 font-semibold underline-offset-8 hover:underline">Account</Link>
      </header>
      <div className="flex-1 xl:flex xl:items-start">
        <Suspense fallback={<div className="mx-5 min-h-13 md:mx-8 xl:mr-0 xl:w-56 xl:shrink-0" />}><Menu /></Suspense>
        <div className="min-w-0 flex-1 xl:-mt-6">{children}</div>
      </div>
    </div>
  );
}
