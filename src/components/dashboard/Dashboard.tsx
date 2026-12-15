"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Lightbulb,
  LineChart as LineIcon,
  MapPin,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  Wallet,
} from "lucide-react";
import { MACRO, REGIONS, SAMPLE_CSV, YEARS } from "@/data/dataset";
import {
  buildCsvBase,
  buildRecommendations,
  buildRegionBase,
  DEFAULT_LEVERS,
  simulate,
  ZERO_LEVERS,
  type Levers,
  type Recommendation,
} from "@/lib/simulation";
import { fmtNum, fmtSigned, pctChange } from "@/lib/format";
import { Badge, Card, CardHeader, PageHeader } from "@/components/ui";
import { KpiCard } from "./KpiCard";
import { Simulator } from "./Simulator";
import { CashFlowChart, RevenueCostChart } from "./Charts";

interface CsvData {
  name: string;
  rows: { revenue: number; cost: number }[];
}

interface SavedScenario {
  id: string;
  name: string;
  regionId: string;
  year: number;
  levers: Levers;
  savedAt: string;
}

const STORAGE_KEY = "finpulse.scenarios.v1";

function parseNumber(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v !== "string") return NaN;
  return Number(v.replace(/\s/g, "").replace(",", "."));
}

function RecommendationItem({ rec, index }: { rec: Recommendation; index: number }) {
  const styles = {
    xavf: { box: "border-rose-200 bg-rose-50/70", icon: <ShieldAlert className="h-4 w-4 text-rose-600" />, tag: <Badge tone="red">Yuqori xavf</Badge> },
    ogohlantirish: { box: "border-amber-200 bg-amber-50/70", icon: <AlertTriangle className="h-4 w-4 text-amber-600" />, tag: <Badge tone="amber">Diqqat</Badge> },
    ijobiy: { box: "border-emerald-200 bg-emerald-50/60", icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />, tag: <Badge tone="green">Samarali</Badge> },
  } as const;
  const s = styles[rec.level];
  return (
    <div className={`rounded-xl border p-4 ${s.box}`}>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          {s.icon}
          <span>
            {index + 1}. {rec.title}
          </span>
        </div>
        {s.tag}
      </div>
      <p className="text-[13px] leading-relaxed text-slate-600">{rec.text}</p>
    </div>
  );
}

export function Dashboard() {
  const [regionId, setRegionId] = useState(REGIONS[0].id);
  const [year, setYear] = useState<number>(2025);
  const [levers, setLevers] = useState<Levers>(DEFAULT_LEVERS);
  const [csv, setCsv] = useState<CsvData | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [scenarioName, setScenarioName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setScenarios(JSON.parse(raw) as SavedScenario[]);
    } catch {
      /* localStorage mavjud emas */
    }
  }, []);

  const persist = (list: SavedScenario[]) => {
    setScenarios(list);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      /* e'tiborsiz */
    }
  };

  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];

  const { sim, prev, compareLabel } = useMemo(() => {
    if (csv) {
      const base = buildCsvBase(csv.rows);
      return {
        sim: simulate(base, levers, 45),
        prev: simulate(base, ZERO_LEVERS, 45),
        compareLabel: "AIsiz holatga nisbatan",
      };
    }
    return {
      sim: simulate(buildRegionBase(region, year), levers, region.dso),
      prev: simulate(buildRegionBase(region, year - 1), levers, region.dso),
      compareLabel: `${year - 1}-yilga nisbatan (YoY)`,
    };
  }, [csv, levers, region, year]);

  const recommendations = useMemo(() => buildRecommendations(sim, levers), [sim, levers]);
  const macro = MACRO.find((m) => m.year === year);

  const handleFile = (file: File) => {
    setCsvError(null);
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: (res) => {
        const rows = res.data
          .map((r) => {
            const keys = Object.keys(r);
            const find = (names: string[]) => keys.find((k) => names.includes(k.trim().toLowerCase()));
            const revKey = find(["tushum", "daromad", "revenue", "income"]);
            const costKey = find(["xarajat", "xarajatlar", "cost", "costs", "expense"]);
            return {
              revenue: revKey ? parseNumber(r[revKey]) : NaN,
              cost: costKey ? parseNumber(r[costKey]) : NaN,
            };
          })
          .filter((r) => Number.isFinite(r.revenue) && Number.isFinite(r.cost));
        if (rows.length < 3) {
          setCsvError("CSV faylda kamida 3 qator va «tushum», «xarajat» ustunlari bo‘lishi kerak.");
          return;
        }
        setCsv({ name: file.name, rows: rows.slice(0, 12) });
      },
      error: (err) => setCsvError(`Faylni o‘qishda xatolik: ${err.message}`),
    });
  };

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finpulse_namuna.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveScenario = () => {
    const name = scenarioName.trim() || `${region.name} · ${year} · AI ${levers.automation}%`;
    const item: SavedScenario = {
      id: `${Date.now()}`,
      name,
      regionId,
      year,
      levers,
      savedAt: new Date().toLocaleString("uz-UZ"),
    };
    persist([item, ...scenarios].slice(0, 12));
    setScenarioName("");
  };

  const select = "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-navy-900 shadow-sm outline-none focus:border-navy-400 focus:ring-2 focus:ring-navy-100 disabled:opacity-50";

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        eyebrow="1-shakl · Boshqaruv paneli (Dashboard)"
        title="Moliyaviy-operatsion boshqaruv paneli"
        description="Namunaviy kichik va o‘rta biznes subyektining 12 oylik pul oqimi: an’anaviy boshqaruv va FinPulse AI ssenariylari taqqoslanadi."
      />

      {/* Filtrlar */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <MapPin className="h-4 w-4 text-navy-500" /> Hudud
            <select className={select} value={regionId} onChange={(e) => setRegionId(e.target.value)} disabled={!!csv}>
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
            Davr
            <select className={select} value={year} onChange={(e) => setYear(Number(e.target.value))} disabled={!!csv}>
              {YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                  {y === 2026 ? " (prognoz)" : ""}
                </option>
              ))}
            </select>
          </label>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
            />
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-navy-700"
            >
              <Upload className="h-4 w-4" /> CSV yuklash
            </button>
            <button
              onClick={() => {
                setCsv(null);
                setCsvError(null);
                setRegionId(REGIONS[0].id);
                setYear(2025);
                setLevers(DEFAULT_LEVERS);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-800 hover:bg-slate-50"
            >
              <Database className="h-4 w-4" /> Demo ma’lumotlar
            </button>
            <button onClick={downloadSample} className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-medium text-navy-600 hover:underline" title="CSV formati: oy, tushum, xarajat (mln so‘m)">
              <Download className="h-3.5 w-3.5" /> Namuna CSV
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-[11.5px] text-slate-500">
          {csv ? (
            <>
              <Badge tone="navy">
                <FileSpreadsheet className="h-3 w-3" /> {csv.name}
              </Badge>
              <span>{csv.rows.length} oylik ma’lumot yuklandi · DSO = 45 kun (standart) · hudud va davr filtrlari o‘chirilgan</span>
            </>
          ) : (
            <>
              <Badge tone="slate">Manba: Stat.uz, CBU.uz</Badge>
              <span>
                {region.name}: KB ulushi YaHMda ≈ {fmtNum(region.smeShare, 1)}% · faol KOB ≈ {fmtNum(region.activeSme, 1)} ming · DSO {region.dso} kun
              </span>
              {macro ? (
                <span>
                  · {year}: inflyatsiya {fmtNum(macro.inflation, 1)}%, CBU stavkasi {fmtNum(macro.policyRate, 1)}%, YaIM o‘sishi {fmtNum(macro.gdpGrowth, 1)}%
                  {macro.status !== "rasmiy" ? ` (${macro.status})` : ""}
                </span>
              ) : null}
            </>
          )}
          {csvError ? <span className="font-medium text-rose-600">{csvError}</span> : null}
        </div>
      </Card>

      {/* KPI */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Jami tushum"
          value={fmtNum(sim.ai.revenue, 0)}
          unit="mln so‘m"
          change={pctChange(sim.ai.revenue, prev.ai.revenue)}
          changeLabel={compareLabel}
          icon={<Wallet className="h-4 w-4" />}
          accent="navy"
          footnote={<>AIsiz: {fmtNum(sim.trad.revenue, 0)} mln so‘m</>}
        />
        <KpiCard
          label="Sof foyda"
          value={fmtNum(sim.ai.netProfit, 0)}
          unit="mln so‘m"
          change={pctChange(sim.ai.netProfit, prev.ai.netProfit)}
          changeLabel={compareLabel}
          icon={<TrendingUp className="h-4 w-4" />}
          accent="emerald"
          footnote={<>Foyda solig‘i 15% chegirilgan · AIsiz: {fmtNum(sim.trad.netProfit, 0)} mln so‘m</>}
        />
        <KpiCard
          label="Kassa uzilishi xavfi"
          value={fmtNum(sim.ai.risk, 1)}
          unit="%"
          change={sim.ai.risk - prev.ai.risk}
          changeSuffix=" p.p."
          higherIsBetter={false}
          changeLabel={compareLabel}
          icon={<ShieldAlert className="h-4 w-4" />}
          accent="rose"
          footnote={
            <>
              AIsiz: <b className="text-rose-600">{fmtNum(sim.trad.risk, 1)}%</b> · minus qoldiqli oylar: {sim.trad.gapMonths} → {sim.ai.gapMonths}
            </>
          }
        />
        <KpiCard
          label="AI-optimallashtirish samarasi"
          value={fmtSigned(sim.aiEffect, 1, "")}
          unit="%"
          change={sim.aiEffect - prev.aiEffect}
          changeSuffix=" p.p."
          changeLabel={compareLabel}
          icon={<Sparkles className="h-4 w-4" />}
          accent="sky"
          footnote={<>Qo‘shimcha sof foyda: +{fmtNum(sim.ai.netProfit - sim.trad.netProfit, 1)} mln so‘m · bo‘shagan pul: {fmtNum(sim.releasedCash, 1)} mln so‘m</>}
        />
      </div>

      {/* Simulyator */}
      <div className="mb-6">
        <Simulator levers={levers} onChange={setLevers} />
      </div>

      {/* Grafiklar */}
      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Pul oqimi (Cash Flow) prognozi"
            subtitle="Oy oxiridagi pul qoldig‘i, mln so‘m · qizil zona — kassa uzilishi"
            icon={<LineIcon className="h-4 w-4" />}
            action={
              <Badge tone={sim.ai.minBalance < 0 ? "red" : "green"}>
                Min. qoldiq: {fmtNum(sim.trad.minBalance, 0)} → {fmtNum(sim.ai.minBalance, 0)}
              </Badge>
            }
          />
          <div className="p-4">
            <CashFlowChart data={sim.months} />
          </div>
        </Card>
        <Card>
          <CardHeader
            title="Xarajatlar va daromadlar dinamikasi"
            subtitle="FinPulse AI ssenariysi bo‘yicha oylik tushum, xarajat va sof foyda, mln so‘m"
            icon={<BarChart3 className="h-4 w-4" />}
          />
          <div className="p-4">
            <RevenueCostChart data={sim.months} />
          </div>
        </Card>
      </div>

      {/* Tavsiyalar va ssenariylar */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="AI Tavsiyalar" subtitle="Simulyator parametrlari va prognoz natijalari asosida avtomatik shakllantiriladi" icon={<Lightbulb className="h-4 w-4" />} />
          <div className="grid gap-3 p-5">
            {recommendations.map((r, i) => (
              <RecommendationItem key={r.title} rec={r} index={i} />
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Saqlangan ssenariylar" subtitle="Brauzer xotirasida (localStorage) saqlanadi" icon={<Save className="h-4 w-4" />} />
          <div className="p-5">
            <div className="flex gap-2">
              <input
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                placeholder="Ssenariy nomi"
                className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-navy-400 focus:ring-2 focus:ring-navy-100"
              />
              <button onClick={saveScenario} className="inline-flex items-center gap-1.5 rounded-lg bg-navy-800 px-3 py-2 text-sm font-medium text-white hover:bg-navy-700">
                <Save className="h-4 w-4" /> Saqlash
              </button>
            </div>
            <ul className="mt-4 space-y-2">
              {scenarios.length === 0 ? <li className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">Hozircha saqlangan ssenariy yo‘q</li> : null}
              {scenarios.map((s) => (
                <li key={s.id} className="group flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2">
                  <button
                    className="min-w-0 flex-1 text-left"
                    onClick={() => {
                      setCsv(null);
                      setRegionId(s.regionId);
                      setYear(s.year);
                      setLevers(s.levers);
                    }}
                    title="Yuklash"
                  >
                    <div className="truncate text-sm font-medium text-navy-900">{s.name}</div>
                    <div className="text-[11px] text-slate-500">
                      AI {s.levers.automation}% · zaxira {s.levers.inventory}% · debitorlik {s.levers.receivables}% · {s.savedAt}
                    </div>
                  </button>
                  <button onClick={() => persist(scenarios.filter((x) => x.id !== s.id))} className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="O‘chirish">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}
