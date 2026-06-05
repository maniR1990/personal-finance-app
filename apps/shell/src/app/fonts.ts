/**
 * Geist ships pre-configured `next/font/local` instances (not callables).
 * CSS variables: `--font-geist-sans`, `--font-geist-mono` (set on <html> via `.variable`).
 */
export { GeistSans } from "geist/font/sans";
export { GeistMono } from "geist/font/mono";

import { Inter, DM_Sans, Lora } from "next/font/google";

export const fontInter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const fontDmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const fontLora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});
