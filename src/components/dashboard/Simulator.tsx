"use client";

import { Bot, Boxes, HandCoins, RotateCcw, Power } from "lucide-react";
import type { ReactNode } from "react";
import { DEFAULT_LEVERS, ZERO_LEVERS, type Levers } from "@/lib/simulation";
import { Card, CardHeader } from "@/components/ui";

interface SliderProps {
  label: string;
  hint: string;
  value: number;
  max: number;
  icon: ReactNode;
  onChange: (v: number) => void;
}

function LeverSlider({ label, hint, value, max, icon, onChange }: SliderProps) {
  const fill = `${(value / max) * 100}%`;
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-navy-900">
          <span className="text-navy-500">{icon}</span>
          {label}
        </div>
        <span className="tabular rounded-lg bg-navy-900 px-2 py-0.5 text-sm font-semibold text-white">{value}%</span>
      </div>
      <input
        type="range"
        className="fp-range"
        min={0}
        max={max}
        step={1}
        value={value}
        style={{ ["--fill" as string]: fill }}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
      />
      <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
        <span>0%</span>
        <span className="text-center text-slate-500">{hint}</span>
        <span>{max}%</span>
      </div>
    </div>
  );
}

export function Simulator({ levers, onChange }: { levers: Levers; onChange: (l: Levers) => void }) {
  return (
    <Card>
      <CardHeader
        title="What-if AI Simulyator"
        subtitle="Slayderlarni suring — barcha KPI, grafiklar va tavsiyalar real vaqtda qayta hisoblanadi"
        icon={<Bot className="h-4 w-4" />}
        action={
          <div className="flex gap-2">
            <button
              onClick={() => onChange(ZERO_LEVERS)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <Power className="h-3.5 w-3.5" /> AIsiz
            </button>
            <button
              onClick={() => onChange(DEFAULT_LEVERS)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Standart
            </button>
          </div>
        }
      />
      <div className="grid gap-3 p-5 md:grid-cols-3">
        <LeverSlider
          label="AI avtomatlashtirish darajasi"
          hint="doimiy xarajatlar ↓, prognoz aniqligi ↑"
          value={levers.automation}
          max={100}
          icon={<Bot className="h-4 w-4" />}
          onChange={(v) => onChange({ ...levers, automation: v })}
        />
        <LeverSlider
          label="Ombor zaxiralarini optimallashtirish"
          hint="muzlatilgan aylanma mablag‘ ↓"
          value={levers.inventory}
          max={50}
          icon={<Boxes className="h-4 w-4" />}
          onChange={(v) => onChange({ ...levers, inventory: v })}
        />
        <LeverSlider
          label="Debitorlik qarzini qisqartirish"
          hint="DSO ↓, pul tushumi tezlashadi"
          value={levers.receivables}
          max={50}
          icon={<HandCoins className="h-4 w-4" />}
          onChange={(v) => onChange({ ...levers, receivables: v })}
        />
      </div>
    </Card>
  );
}
