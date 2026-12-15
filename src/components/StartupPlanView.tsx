"use client";

import { useMemo, useState } from "react";
import {
  Area,
  Bar,
  BarChart,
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
import { Coins, Download, Percent, Rocket, RotateCcw, Target, TrendingUp, Users } from "lucide-react";
import { buildStartupPlan, DEFAULT_STARTUP, type StartupInputs, type StartupYear } from "@/lib/startup";
import { downloadCsv, fmtNum } from "@/lib/format";
import { useMounted } from "@/lib/useMounted";
import { Badge, Card, CardHeader, ChartSkeleton, PageHeader } from "@/components/ui";

function NumField({ label, value, onChange, step = 1, suffix }: { label: string; value: number; onChange: (v: number) => void; step?: number; suffix?: string }) {
  return (
    <label className="block">
      <span className="text-[11.5px] font-medium text-slate-500">{label}</span>
      <div className="mt-1 flex items-center rounded-lg border border-slate-200 bg-white focus-within:border-navy-400 focus-within:ring-2 focus-within:ring-navy-100">
        <input
          type="number"
          className="tabular w-full rounded-lg bg-transparent px-3 py-1.5 text-sm font-medium text-navy-900 outline-none"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={0}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
        />
        {suffix ? <span className="whitespace-nowrap pr-3 text-xs text-slate-400">{suffix}</span> : null}
      </div>
    </label>
  );
}

const ROWS: { key: keyof StartupYear; label: string; bold?: boolean; negative?: boolean; pct?: boolean }[] = [
  { key: "clientsEnd", label: "Faol B2B mijozlar (yil oxiri)" },
  { key: "revenue", label: "Tushum (B2B obunalar)", bold: true },
  { key: "cloud", label: "Bulut infratuzilmasi (tannarx)", negative: true },
  { key: "grossProfit", label: "Yalpi foyda", bold: true },
  { key: "grossMargin", label: "Yalpi marja, %", pct: true },
  { key: "payroll", label: "Mehnatga haq to‘lash fondi (FOT)", negative: true },
  { key: "socialTax", label: "Ijtimoiy soliq (12%)", negative: true },
  { key: "marketing", label: "Marketing va sotuv", negative: true },
  { key: "other", label: "Ofis, litsenziya va boshqa xarajatlar", negative: true },
  { key: "ebit", label: "Operatsion foyda (EBIT)", bold: true },
  { key: "tax", label: "Foyda solig‘i (15%, zarar o‘tkazilgan holda)", negative: true },
  { key: "netProfit", label: "Sof foyda", bold: true },
  { key: "netMargin", label: "Sof rentabellik, %", pct: true },
  { key: "cumulativeNet", label: "Jamg‘arilgan sof foyda" },
  { key: "roi", label: "ROI (jamg‘arilgan), %", pct: true },
];

export function StartupPlanView() {
  const mounted = useMounted();
  const [inp, setInp] = useState<StartupInputs>(DEFAULT_STARTUP);
  const plan = useMemo(() => buildStartupPlan(inp), [inp]);
  const set = <K extends keyof StartupInputs>(k: K, v: StartupInputs[K]) => setInp((p) => ({ ...p, [k]: v }));
  const setTriple = (k: "clients" | "staff", i: number, v: number) =>
    setInp((p) => {
      const arr = [...p[k]] as [number, number, number];
      arr[i] = Math.round(v);
      return { ...p, [k]: arr };
    });

  const kpis = [
    { label: "3 yillik tushum", value: `${fmtNum(plan.years.reduce((s, y) => s + y.revenue, 0) / 1000, 1)}`, unit: "mln so‘m", icon: <Coins className="h-4 w-4" /> },
    { label: "Zararsizlik nuqtasi (oy)", value: plan.breakEvenMonth ? `${plan.breakEvenMonth}-oy` : "—", unit: `≈ ${Number.isFinite(plan.breakEvenClients) ? plan.breakEvenClients : "∞"} mijoz`, icon: <Target className="h-4 w-4" /> },
    { label: "Investitsiyani qoplash (payback)", value: plan.paybackMonth ? `${plan.paybackMonth}-oy` : "36+ oy", unit: "", icon: <TrendingUp className="h-4 w-4" /> },
    { label: "ROI (3 yil)", value: `${fmtNum(plan.roi3y, 0)}%`, unit: plan.irr !== null ? `IRR ${fmtNum(plan.irr, 1)}%` : "", icon: <Percent className="h-4 w-4" /> },
  ];

  const exportPlan = () => {
    const rows: (string | number)[][] = [["Ko‘rsatkich (ming so‘m)", "1-yil", "2-yil", "3-yil"]];
    ROWS.forEach((r) => rows.push([r.label, ...plan.years.map((y) => (y[r.key] as number).toFixed(r.pct ? 1 : 0))]));
    rows.push([]);
    rows.push(["Zararsizlik nuqtasi (oy)", plan.breakEvenMonth ?? "—"]);
    rows.push(["Payback (oy)", plan.paybackMonth ?? "36+"]);
    rows.push(["NPV (20%)", plan.npv.toFixed(0)]);
    rows.push(["IRR, %", plan.irr !== null ? plan.irr.toFixed(1) : "—"]);
    downloadCsv("finpulse_startap_moliyaviy_reja.csv", rows);
  };

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        eyebrow="3-shakl · Startap moliyaviy rejasi"
        title="«FinPulse AI» startapining 3 yillik moliyaviy rejasi"
        description="Barcha qiymatlar ming so‘mda. Parametrlarni o‘zgartiring — jadval, zararsizlik nuqtasi va ROI darhol qayta hisoblanadi."
      >
        <div className="flex gap-2">
          <button onClick={() => setInp(DEFAULT_STARTUP)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-800 hover:bg-slate-50">
            <RotateCcw className="h-4 w-4" /> Standart
          </button>
          <button onClick={exportPlan} className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-navy-700">
            <Download className="h-4 w-4" /> CSV yuklab olish
          </button>
        </div>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="p-5">
            <div className="flex items-start justify-between">
              <p className="text-[13px] font-medium text-slate-500">{k.label}</p>
              <div className="rounded-xl bg-gradient-to-br from-navy-600 to-navy-800 p-2 text-white">{k.icon}</div>
            </div>
            <p className="tabular mt-3 text-[26px] font-bold leading-none text-navy-950">{k.value}</p>
            {k.unit ? <p className="mt-2 text-xs text-slate-500">{k.unit}</p> : null}
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader title="Reja parametrlari" subtitle="Biznes-model taxminlari" icon={<Rocket className="h-4 w-4" />} />
          <div className="space-y-4 p-5">
            <NumField label="Oylik obuna narxi (1 mijoz)" value={inp.price} onChange={(v) => set("price", v)} step={50} suffix="ming so‘m" />
            <div>
              <p className="mb-1 flex items-center gap-1 text-[11.5px] font-medium text-slate-500">
                <Users className="h-3.5 w-3.5" /> Yil oxiridagi mijozlar
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <NumField key={i} label={`${i + 1}-yil`} value={inp.clients[i]} onChange={(v) => setTriple("clients", i, v)} step={10} />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[11.5px] font-medium text-slate-500">Xodimlar soni</p>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <NumField key={i} label={`${i + 1}-yil`} value={inp.staff[i]} onChange={(v) => setTriple("staff", i, v)} />
                ))}
              </div>
            </div>
            <NumField label="O‘rtacha oylik ish haqi" value={inp.salary} onChange={(v) => set("salary", v)} step={500} suffix="ming so‘m" />
            <div className="grid grid-cols-2 gap-2">
              <NumField label="Ijtimoiy soliq" value={inp.socialTax} onChange={(v) => set("socialTax", v)} suffix="%" />
              <NumField label="Foyda solig‘i" value={inp.profitTax} onChange={(v) => set("profitTax", v)} suffix="%" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NumField label="Bulut / mijoz / oy" value={inp.cloudPerClient} onChange={(v) => set("cloudPerClient", v)} step={10} suffix="ming" />
              <NumField label="Bulut bazaviy / oy" value={inp.cloudBase} onChange={(v) => set("cloudBase", v)} step={500} suffix="ming" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NumField label="Marketing (tushumdan)" value={inp.marketingPct} onChange={(v) => set("marketingPct", v)} suffix="%" />
              <NumField label="Marketing bazaviy / oy" value={inp.marketingBase} onChange={(v) => set("marketingBase", v)} step={1000} suffix="ming" />
            </div>
            <NumField label="Boshqa doimiy xarajatlar / oy" value={inp.other} onChange={(v) => set("other", v)} step={1000} suffix="ming so‘m" />
            <NumField label="Boshlang‘ich investitsiya (seed)" value={inp.investment} onChange={(v) => set("investment", v)} step={50000} suffix="ming so‘m" />
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Prognoz moliyaviy natijalar hisoboti"
              subtitle="ming so‘m · ijtimoiy soliq FOTning 12% miqdorida avtomatik hisoblanadi"
              icon={<Coins className="h-4 w-4" />}
              action={<Badge tone={plan.npv >= 0 ? "green" : "red"}>NPV (20%): {fmtNum(plan.npv, 0)}</Badge>}
            />
            <div className="overflow-x-auto p-5">
              <table className="tabular w-full text-[13px]">
                <thead>
                  <tr className="border-b-2 border-navy-900 text-right text-navy-900">
                    <th className="py-2 text-left font-semibold">Ko‘rsatkich</th>
                    <th className="py-2 font-semibold">1-yil</th>
                    <th className="py-2 font-semibold">2-yil</th>
                    <th className="py-2 font-semibold">3-yil</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((r) => (
                    <tr key={r.key} className={`border-b border-slate-100 ${r.bold ? "bg-navy-50/50 font-semibold text-navy-900" : "text-slate-600"}`}>
                      <td className="py-1.5 pr-4">{r.label}</td>
                      {plan.years.map((y) => {
                        const v = y[r.key] as number;
                        const shown = r.negative ? -v : v;
                        return (
                          <td key={y.year} className={`py-1.5 text-right ${shown < 0 ? "text-rose-600" : ""}`}>
                            {r.key === "clientsEnd" ? fmtNum(v, 0) : r.pct ? `${fmtNum(v, 1)}%` : fmtNum(shown, 0)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Zararsizlik nuqtasi (Break-even point)"
              subtitle="Oylik tushum va xarajatlar (chap o‘q) hamda jamg‘arilgan pul oqimi (o‘ng o‘q), ming so‘m"
              icon={<Target className="h-4 w-4" />}
              action={
                <div className="flex gap-2">
                  {plan.breakEvenMonth ? <Badge tone="green">BEP: {plan.breakEvenMonth}-oy</Badge> : null}
                  {plan.paybackMonth ? <Badge tone="navy">Payback: {plan.paybackMonth}-oy</Badge> : null}
                </div>
              }
            />
            <div className="p-4">
              {!mounted ? (
                <ChartSkeleton height={340} />
              ) : (
                <ResponsiveContainer width="100%" height={340}>
                  <ComposedChart data={plan.months} margin={{ top: 26, right: 8, left: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cumFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#059669" stopOpacity={0.25} />
                        <stop offset="1" stopColor="#059669" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(m: number) => `${m}`} interval={2} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="l" tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v: number) => fmtNum(v / 1000, 0)} width={48} axisLine={false} tickLine={false} label={{ value: "mln so‘m", angle: -90, position: "insideLeft", fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis yAxisId="r" orientation="right" tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v: number) => fmtNum(v / 1000, 0)} width={52} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(value, name) => [`${fmtNum(Number(value), 0)} ming so‘m`, name]}
                      labelFormatter={(m) => `${m}-oy`}
                      contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} iconType="circle" />
                    <ReferenceLine yAxisId="r" y={0} stroke="#64748b" strokeDasharray="4 4" />
                    {plan.breakEvenMonth ? (
                      <ReferenceLine yAxisId="l" x={plan.breakEvenMonth} stroke="#059669" strokeDasharray="5 4" label={{ value: "BEP", position: "top", fill: "#059669", fontSize: 11 }} />
                    ) : null}
                    {plan.paybackMonth ? (
                      <ReferenceLine yAxisId="l" x={plan.paybackMonth} stroke="#1f4287" strokeDasharray="5 4" label={{ value: "Payback", position: "top", fill: "#1f4287", fontSize: 11 }} />
                    ) : null}
                    <Area yAxisId="r" type="monotone" dataKey="cumulativeCash" name="Jamg‘arilgan pul oqimi" stroke="#059669" fill="url(#cumFill)" strokeWidth={2} isAnimationActive={false} />
                    <Line yAxisId="l" type="monotone" dataKey="revenue" name="Oylik tushum" stroke="#1f4287" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                    <Line yAxisId="l" type="monotone" dataKey="totalCost" name="Oylik xarajatlar" stroke="#e11d48" strokeWidth={2} strokeDasharray="6 3" dot={false} isAnimationActive={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="ROI dinamikasi" subtitle="Yillik sof foyda va jamg‘arilgan ROI" icon={<Percent className="h-4 w-4" />} />
            <div className="p-4">
              {!mounted ? (
                <ChartSkeleton height={260} />
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={plan.years.map((y) => ({ name: `${y.year}-yil`, netProfit: y.netProfit, roi: y.roi }))} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="l" tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v: number) => fmtNum(v / 1000, 0)} width={52} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="r" orientation="right" tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v: number) => `${fmtNum(v, 0)}%`} width={52} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(value, name) => (name === "ROI, %" ? [`${fmtNum(Number(value), 1)}%`, name] : [`${fmtNum(Number(value), 0)} ming so‘m`, name])}
                      contentStyle={{ borderRadius: 12, fontSize: 12 }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
                    <ReferenceLine yAxisId="l" y={0} stroke="#94a3b8" />
                    <Bar yAxisId="l" dataKey="netProfit" name="Sof foyda" fill="#1f4287" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false} />
                    <Bar yAxisId="r" dataKey="roi" name="ROI, %" fill="#34d399" radius={[6, 6, 0, 0]} maxBarSize={56} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
