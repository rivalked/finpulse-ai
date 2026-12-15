import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "FinPulse AI — KOB uchun moliyaviy-operatsion boshqaruv platformasi",
  description:
    "Sun’iy intellekt asosida biznes jarayonlarini optimallashtirish: kassa uzilishlarini prognozlash, aylanma mablag‘ni optimallashtirish va AI-tahlil (TDIU magistrlik loyiha ishi).",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="min-w-0 flex-1 px-4 pb-16 pt-20 md:px-8 lg:pt-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
