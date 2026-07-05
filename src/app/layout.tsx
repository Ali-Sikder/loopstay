import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Loomstay",
  description: "Branded digital concierge and hotel operations portal",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
