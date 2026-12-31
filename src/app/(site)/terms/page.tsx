import type { Metadata } from "next";
import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <PolicyPage
      title="Terms"
      intro="These are the rules for using WedVibe, in plain language."
      sections={[
        { title: "Before you pay", points: ["You can create, edit and preview invitations for free.", "Previews carry a “Preview” mark and cannot be shared with guests as the real invitation."] },
        { title: "Paying and publishing", points: ["You pay once by bank transfer and upload the receipt.", "Publishing, guest links, the QR code and replies start after we approve the payment.", "There are no yearly or renewal fees."] },
        { title: "Changing your plan", points: ["You can upgrade your plan at any time by paying the difference.", "Plans cannot be downgraded after payment is approved."] },
        { title: "How long it stays online", points: ["Invitations stay online for the lifetime of the WedVibe service.", "You can ask us to delete your invitation and its data."] },
        { title: "Your content", points: ["Your words, photos and music stay yours. You let us store and show them so your invitation works.", "Only add photos, music and guest details that you have the right to use.", "You choose which guest photos and wishes appear.", "You look after the photos you add to the extra space of an album website. SKYLINE SOFTWARE does not manage them."] },
      ]}
    />
  );
}
