import type { Metadata } from "next";
import { Suspense } from "react";
import { siteType } from "@/app/site-type";
import { AppDock, AppHeader } from "@/components/account/app-shell";
import { Tour } from "@/components/help/tour";

export const metadata: Metadata = { title: "Your dashboard", robots: { index: false } };

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className={`${siteType} dash flex min-h-dvh overflow-x-clip flex-col pb-28 md:pb-0 print:pb-0`}>
      <Suspense fallback={<div className="min-h-16 md:min-h-24" />}><AppHeader /></Suspense>
      <div className="flex-1">{children}</div>
      <Suspense fallback={null}><AppDock /></Suspense>
      <Suspense fallback={null}><Tour /></Suspense>
    </div>
  );
}
