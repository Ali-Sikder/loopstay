import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.loomstay.com.au";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Loomstay — QR Guest Portal for Independent Hotels",
    template: "%s · Loomstay",
  },
  description:
    "Give every room a QR card that opens your hotel's guest portal—Wi-Fi, guide, requests, feedback and ordering—with one shared staff inbox.",
  keywords: [
    "hotel guest portal",
    "digital concierge",
    "hotel guest messaging",
    "QR hotel guide",
    "independent hotel software",
  ],
  openGraph: {
    title: "Loomstay — One QR card. Your whole hotel in their pocket.",
    description:
      "A branded QR guest portal and shared staff inbox for independent hotels, motels and serviced apartments.",
    url: siteUrl,
    siteName: "Loomstay",
    locale: "en_AU",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loomstay — QR Guest Portal for Independent Hotels",
    description: "One simple guest portal and one calm staff inbox, with no app required.",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU">
      <body>{children}</body>
    </html>
  );
}
