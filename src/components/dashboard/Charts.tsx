"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthResult } from "@/lib/simulation";
import { fmtNum } from "@/lib/format";
import { useMounted } from "@/lib/useMounted";
import { ChartSkeleton } from "@/components/ui";

const NAVY = "#1f4287";
const EMERALD = "#059669";
const ROSE = "#e11d48";
const SLATE = "#94a3b8";

interface TooltipEntry {
  name?: string | number;
  value?: number | string | (number | string)[];
  color?: string;
  dataKey?: string | number;
}

function MoneyTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipEntry[]; label?: string | number }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2.5 text-xs shadow-lg backdrop-blur">
      <div className="mb-1.5 font-semibold text-navy-900">{label}</div>
      {payload.map((p) => {
        const v = Number(p.value);
        return (
          <div key={String(p.dataKey)} className="flex items-center justify-between gap-6 py-0.5">
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
              {p.name}
            </span>
            <span className={`tabular font-semibold ${v < 0 ? "text-rose-600" : "text-navy-900"}`}>{fmtNum(v, 1)} mln so‘m</span>
          </div>
        );
      })}
    </div>
  );
}

const axisTick = { fill: "#64748b", fontSize: 11 };

export function CashFlowChart({ data }: { data: MonthResult[] }) {
  const mounted = useMounted();
  if (!mounted) return <ChartSkeleton height={320} />;

  const values = data.map((d) => d.balanceTrad);
  const maxV = Math.max(...values, 0);
  const minV = Math.min(...values, 0);
  const zeroOffset = maxV - minV === 0 ? 0 : maxV / (maxV - minV);

  return (
    <ResponsiveContainer width="100%" height={320}>
      <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="tradFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={SLATE} stopOpacity={0.25} />
            <stop offset={zeroOffset} stopColor={SLATE} stopOpacity={0.08} />
            <stop offset={zeroOffset} stopColor={ROSE} stopOpacity={0.18} />
            <stop offset="1" stopColor={ROSE} stopOpacity={0.45} />
          </linearGradient>
          <linearGradient id="tradStroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#64748b" />
            <stop offset={zeroOffset} stopColor="#64748b" />
            <stop offset={zeroOffset} stopColor={ROSE} />
            <stop offset="1" stopColor={ROSE} />
          </linearGradient>
          <linearGradient id="aiFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={EMERALD} stopOpacity={0.22} />
            <stop offset="1" stopColor={EMERALD} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} width={56} tickFormatter={(v: number) => fmtNum(v, 0)} />
        <Tooltip content={<MoneyTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
        <ReferenceLine y={0} stroke={ROSE} strokeDasharray="5 4" label={{ value: "Kassa uzilishi chegarasi", position: "insideBottomRight", fill: ROSE, fontSize: 11 }} />
        <Area
          type="monotone"
          dataKey="balanceTrad"
          name="AIsiz (an’anaviy)"
          stroke="url(#tradStroke)"
          strokeWidth={2}
          strokeDasharray="6 3"
          fill="url(#tradFill)"
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="balanceAi"
          name="FinPulse AI bilan"
          stroke={EMERALD}
          strokeWidth={2.75}
          fill="url(#aiFill)"
          dot={{ r: 2.5, fill: EMERALD }}
          activeDot={{ r: 5 }}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function RevenueCostChart({ data }: { data: MonthResult[] }) {
  const mounted = useMounted();
  if (!mounted) return <ChartSkeleton height={320} />;
  return (
    <ResponsiveContainer width="100%" height={320}>
      <ComposedChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis yAxisId="left" tick={axisTick} axisLine={false} tickLine={false} width={56} tickFormatter={(v: number) => fmtNum(v, 0)} />
        <YAxis yAxisId="right" orientation="right" tick={axisTick} axisLine={false} tickLine={false} width={44} tickFormatter={(v: number) => fmtNum(v, 0)} />
        <Tooltip content={<MoneyTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
        <Bar yAxisId="left" dataKey="revenueAi" name="Daromad (tushum)" fill={NAVY} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        <Bar yAxisId="left" dataKey="costAi" name="Xarajatlar" fill="#93b4e6" radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
        <Line yAxisId="left" type="monotone" dataKey="costTrad" name="Xarajatlar (AIsiz)" stroke={SLATE} strokeDasharray="4 4" strokeWidth={1.5} dot={false} isAnimationActive={false} />
        <Line yAxisId="right" type="monotone" dataKey="profitAi" name="Sof foyda (o‘ng o‘q)" stroke={EMERALD} strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
