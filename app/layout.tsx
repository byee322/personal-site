import type { Metadata } from "next";
import { Instrument_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { site } from "./site";

const display = Plus_Jakarta_Sans({ variable: "--font-display", subsets: ["latin"], weight: ["600", "700", "800"] });
const text = Instrument_Sans({ variable: "--font-text", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${site.name}: AI, from demo to deployed`,
  description:
    "Three live AI systems built the way I'd ship them to a customer: measured, safe, and connected to the systems people already use.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The font variables go on <html> so the stylesheet's :root tokens can use them.
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
