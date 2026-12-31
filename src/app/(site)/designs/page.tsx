import type { Metadata } from "next";
import { DesignGallery } from "@/components/site/design-gallery";
import { DesignRequestButton } from "@/components/site/design-request";
import { Card } from "@/components/ui/card";
import { templates } from "@/generated/templates";

export const metadata: Metadata = { title: "Designs", description: "See every WedVibe invitation design in a live phone preview." };

export default function DesignsPage() {
  return (
    <div className="page-width py-10 md:py-16">
      <h1 className="text-4xl md:text-6xl">Designs</h1>
      <p className="mt-3 mb-7 max-w-[60ch]">Preview any design with sample details. You can change your design later without typing anything again.</p>
      <DesignGallery templates={templates} level={2} />
      <Card className="mt-12 grid max-w-3xl justify-items-start gap-3">
        <h2 className="text-2xl">Want a design of your own?</h2>
        <p>We can create a different design for your wedding, birthday, corporate event or baby shower. Tell us your idea, and we will contact you soon.</p>
        <DesignRequestButton />
      </Card>
    </div>
  );
}
