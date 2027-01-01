import type { Metadata, Viewport } from "next";
import { Karla, Marcellus, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";

const marcellus = Marcellus({ variable: "--font-marcellus", subsets: ["latin"], weight: "400" });
const karla = Karla({ variable: "--font-karla", subsets: ["latin"] });
// Only downloaded by pages that contain Sinhala or Tamil letters.
const sinhala = Noto_Sans_Sinhala({ variable: "--font-sinhala", subsets: ["sinhala"], preload: false });
const tamil = Noto_Sans_Tamil({ variable: "--font-tamil", subsets: ["tamil"], preload: false });

export const metadata: Metadata = {
  title: { default: "WedVibe: online invitations for Sri Lanka", template: "%s | WedVibe" },
  description:
    "Make a wedding, homecoming, birthday, corporate or baby shower invitation online, share it on WhatsApp and see who is coming.",
};

export const viewport: Viewport = { themeColor: "#7a0f1f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${marcellus.variable} ${karla.variable} ${sinhala.variable} ${tamil.variable} antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
