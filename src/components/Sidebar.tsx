"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Activity, BookOpen, Calculator, GraduationCap, LayoutDashboard, Menu, Rocket, X } from "lucide-react";

const NAV = [
  { href: "/", label: "Boshqaruv paneli", hint: "1-shakl · Dashboard", icon: LayoutDashboard },
  { href: "/ekonometrika", label: "Ekonometrik tahlil", hint: "2-shakl · Stata/Python modeli", icon: Calculator },
  { href: "/startap", label: "Startap moliyaviy rejasi", hint: "3-shakl · 3 yillik reja", icon: Rocket },
  { href: "/metodologiya", label: "Loyiha haqida", hint: "Metodologiya", icon: BookOpen },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-navy-500 shadow-lg shadow-navy-900/40">
        <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
      </div>
      <div>
        <div className="text-[17px] font-bold leading-none tracking-tight text-white">
          FinPulse <span className="text-sky-300">AI</span>
        </div>
        <div className="mt-1 text-[10.5px] text-navy-200">KOB uchun moliyaviy AI-platforma</div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="mt-8 space-y-1">
      {NAV.map(({ href, label, hint, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
              active ? "bg-white/10 text-white ring-1 ring-white/15" : "text-navy-200 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-sky-300" : ""}`} />
            <span>
              <span className="block text-sm font-medium">{label}</span>
              <span className="block text-[11px] text-navy-300">{hint}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="rounded-xl bg-white/5 p-3 text-[11px] leading-relaxed text-navy-200 ring-1 ring-white/10">
      <div className="mb-1 flex items-center gap-1.5 font-semibold text-white">
        <GraduationCap className="h-4 w-4 text-sky-300" /> TDIU · Magistratura
      </div>
      Loyiha ishi: «Sun’iy intellekt asosida biznes jarayonlarini optimallashtirish»
      <div className="mt-1 text-navy-300">Toshkent · 2026</div>
    </div>
  );

  return (
    <>
      {/* Mobil yuqori panel */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-navy-950 px-4 py-3 lg:hidden">
        <Brand />
        <button aria-label="Menyu" onClick={() => setOpen((v) => !v)} className="rounded-lg p-2 text-white hover:bg-white/10">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-30 bg-navy-950 px-4 pt-16 lg:hidden">
          {nav}
          <div className="mt-6">{footer}</div>
        </div>
      ) : null}

      {/* Desktop yon panel */}
      <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col justify-between bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 px-4 py-6 lg:flex">
        <div>
          <Brand />
          {nav}
        </div>
        {footer}
      </aside>
    </>
  );
}
