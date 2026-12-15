import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { fmtSigned } from "@/lib/format";

interface Props {
  label: string;
  value: string;
  unit?: string;
  change: number;
  changeLabel: string;
  /** true bo'lsa, o'sish — yaxshi (yashil); false — pasayish yaxshi (masalan, xavf) */
  higherIsBetter?: boolean;
  changeSuffix?: string;
  icon: ReactNode;
  footnote?: ReactNode;
  accent?: "navy" | "emerald" | "rose" | "sky";
}

export function KpiCard({ label, value, unit, change, changeLabel, higherIsBetter = true, changeSuffix = "%", icon, footnote, accent = "navy" }: Props) {
  const valid = Number.isFinite(change);
  const good = valid && (higherIsBetter ? change >= 0 : change <= 0);
  const Arrow = !valid || Math.abs(change) < 0.05 ? Minus : change > 0 ? ArrowUpRight : ArrowDownRight;
  const accents = {
    navy: "from-navy-600 to-navy-800",
    emerald: "from-emerald-500 to-emerald-700",
    rose: "from-rose-500 to-rose-700",
    sky: "from-sky-500 to-navy-600",
  } as const;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <p className="text-[13px] font-medium text-slate-500">{label}</p>
        <div className={`rounded-xl bg-gradient-to-br p-2 text-white shadow-sm ${accents[accent]}`}>{icon}</div>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="tabular text-[28px] font-bold leading-none tracking-tight text-navy-950">{value}</span>
        {unit ? <span className="text-sm font-medium text-slate-400">{unit}</span> : null}
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs">
        <span
          className={`inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-md px-1.5 py-0.5 font-semibold ${
            !valid ? "bg-slate-100 text-slate-500" : good ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
          }`}
        >
          <Arrow className="h-3.5 w-3.5" />
          {valid ? fmtSigned(change, 1, changeSuffix) : "—"}
        </span>
        <span className="text-slate-400">{changeLabel}</span>
      </div>
      {footnote ? <div className="mt-3 border-t border-slate-100 pt-2.5 text-[11.5px] text-slate-500">{footnote}</div> : null}
    </div>
  );
}
