import type { Metadata } from "next";
import { PolicyPage } from "@/components/site/policy-page";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy"
      intro="This is what WedVibe keeps about hosts and guests, and who can see it."
      sections={[
        { title: "What we keep", points: ["From hosts: name, phone, email, a scrambled (hashed) password, event details, photos, music and payment receipts.", "From guests: the name and phone number the host adds, their reply, and any message or photos they send."] },
        { title: "Who can see it", points: ["Hosts see their own events and guests only. People a host invites to help see the guest list and planning, but not payments.", "A guest sees the invitation, their own reply, their own table, and guest photos the host chooses to show with the name of the guest who shared them.", "Payment receipts can be seen only by the person who uploaded them and by our admin team.", "Private events never appear in public lists. Full guest lists and phone numbers are never shown to guests."] },
        { title: "Services that help us", points: ["We use other companies to host the website and database, store photos and music, send email and keep a copy of replies in a Google Sheet.", "Maps come from Google and load only when a guest taps “Show map”.", "Sharing on WhatsApp opens WhatsApp, which has its own privacy policy."] },
        { title: "Deleting your data", points: ["A host or a guest can ask for their data to be deleted.", "Hosts can also download their data or delete their account from the Account page."] },
      ]}
    />
  );
}
