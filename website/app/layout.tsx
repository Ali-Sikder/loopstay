import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loomstay — Guest Messaging & Digital Concierge",
  description:
    "An interactive look at Loomstay's guest journey, hotel messaging and staff operations experience.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
