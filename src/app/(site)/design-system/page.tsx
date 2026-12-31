import type { Metadata } from "next";
import { DesignSystemDemo } from "@/components/site/design-system-demo";

export const metadata: Metadata = { title: "Design system", robots: { index: false } };

/** For the team: every shared building block on one page. Not linked from the website. */
export default function DesignSystemPage() {
  return (
    <div className="page-width py-10">
      <h1 className="mb-8 text-4xl">Design system</h1>
      <DesignSystemDemo />
    </div>
  );
}
