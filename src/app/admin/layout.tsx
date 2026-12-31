import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { siteType } from "@/app/site-type";
import { AdminNav } from "@/components/admin/admin-nav";
import { barLink, TopBar } from "@/components/ui/top-bar";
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
    <div className={`${siteType} flex min-h-dvh flex-col`}>
      <header><TopBar home="/admin"><Link href="/app/account" className={barLink}>Account</Link></TopBar></header>
      <div className="flex-1 xl:flex">
        <Suspense fallback={<div className="min-h-13 border-b border-line bg-paper xl:w-72 xl:shrink-0" />}><Menu /></Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
