import type { Metadata } from "next";
import { Suspense } from "react";
import { siteType } from "@/app/site-type";
import { AppHeader, AppNav } from "@/components/account/app-shell";
import { Tour } from "@/components/help/tour";

export const metadata: Metadata = { title: "Your dashboard", robots: { index: false } };

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className={`${siteType} flex min-h-dvh flex-col pb-20 md:pb-0 print:pb-0`}>
      <Suspense fallback={<div className="min-h-16 md:min-h-20" />}><AppHeader /></Suspense>
      <div className="flex-1 xl:flex">
        <Suspense fallback={null}><AppNav /></Suspense>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      <Suspense fallback={null}><Tour /></Suspense>
    </div>
  );
}
