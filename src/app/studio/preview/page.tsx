import type { Metadata } from "next";
import { DraftPreview } from "@/components/studio/draft-preview";

export const metadata: Metadata = { title: "Your invitation preview", robots: { index: false } };

export default function StudioPreviewPage() {
  return <DraftPreview />;
}
