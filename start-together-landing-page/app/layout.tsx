import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";

const display = Funnel_Display({ subsets: ["latin"], variable: "--display" });
const text = Funnel_Sans({ subsets: ["latin"], variable: "--text" });

export const metadata: Metadata = {
  title: "start-together",
  description: "Check whether your startup idea is worth building, get a working first version, and prepare the posts to launch it. You approve every step.",
};
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
