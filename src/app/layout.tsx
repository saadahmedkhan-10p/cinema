import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "CINÉVIEW — Immersive 3D Cinema Seat Experience",
  description:
    "See your seat. Feel the experience. Book with confidence. Interactive 3D cinema auditorium and seat-level screen perspective platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${cormorant.variable} dark h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full bg-[#08080B] text-zinc-100 font-sans selection:bg-[#C81E2B]/35 selection:text-white overflow-x-hidden">
        <AppProviders>{children}</AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
