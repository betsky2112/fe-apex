import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ApexSNBT - Autonomous UTBK Preparation & Admissions Platform",
  description:
    "Platform persiapan UTBK SNBT cerdas berbasis Item Response Theory (IRT 3PL), FSRS spaced repetition, dan analitik metakognisi.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F7F7] text-[#393E46]">
        {children}
        <Analytics />
      </body>
    </html>
  );
}

