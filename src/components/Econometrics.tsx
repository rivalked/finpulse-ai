"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import { Database, Download, FlaskConical, Sigma, Table2, Terminal } from "lucide-react";
import { PANEL_DATA } from "@/data/dataset";
import { correlationMatrix, describe, fmtP, ols, simpleTrend, stars } from "@/lib/econometrics";
import { downloadCsv, fmtSci } from "@/lib/format";
import { useMounted } from "@/lib/useMounted";
import { Badge, Card, CardHeader, ChartSkeleton, PageHeader } from "@/components/ui";

type VarKey = "ln_foyda" | "ai_indeks" | "ln_invest" | "kassa_uzilish" | "xodimlar_soni";

const VARS: { key: VarKey; label: string }[] = [
  { key: "ln_foyda", label: "Sof foydaning logarifmi (ming so‘m)" },
  { key: "ai_indeks", label: "AI joriy etish indeksi (0–1)" },
  { key: "ln_invest", label: "Investitsiyalar logarifmi (ming so‘m)" },
  { key: "kassa_uzilish", label: "Yil davomida kassa uzilishi holatlari soni" },
  { key: "xodimlar_soni", label: "Xodimlar soni (kishi)" },
];

const REGRESSORS: VarKey[] = ["ai_indeks", "ln_invest", "kassa_uzilish", "xodimlar_soni"];

export function Econometrics() {
  const mounted = useMounted();
  const [xVar, setXVar] = useState<VarKey>("ai_indeks");

  const columns = useMemo(() => {
    const out = {} as Record<VarKey, number[]>;
    for (const v of VARS) out[v.key] = PANEL_DATA.map((r) => r[v.key]);
    return out;
  }, []);

  const descriptive = useMemo(() => VARS.map((v) => describe(v.key, columns[v.key])), [columns]);
  const corr = useMemo(
    () =>
      correlationMatrix(
        VARS.map((v) => v.key),
        VARS.map((v) => columns[v.key]),
      ),
    [columns],
  );
  const model = useMemo(
    () =>
      ols(
        "ln_foyda",
        columns.ln_foyda,
        REGRESSORS,
        REGRESSORS.map((k) => columns[k]),
      ),
    [columns],
  );

  const scatter = useMemo(() => {
    const xs = columns[xVar];
    const ys = columns.ln_foyda;
    const { slope, intercept } = simpleTrend(xs, ys);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const points = xs.map((x, i) => ({ x, y: ys[i] }));
    const trend = [
      { x: minX, trend: intercept + slope * minX },
      { x: maxX, trend: intercept + slope * maxX },
    ];
    return { points, trend, slope, intercept };
  }, [columns, xVar]);

  const firms = new Set(PANEL_DATA.map((r) => r.id)).size;
  const years = Array.from(new Set(PANEL_DATA.map((r) => r.yil))).sort();

  const exportCsv = () => {
    const rows: (string | number)[][] = [];
    rows.push(["1-jadval. Tasviriy statistika"]);
    rows.push(["O‘zgaruvchi", "N", "Mean", "SD", "Min", "Median", "Max"]);
    descriptive.forEach((d) => rows.push([d.variable, d.n, fmtSci(d.mean), fmtSci(d.sd), fmtSci(d.min), fmtSci(d.median), fmtSci(d.max)]));
    rows.push([]);
    rows.push(["2-jadval. Korrelyatsion tahlil (Pairwise correlations)"]);
    rows.push(["", ...VARS.map((v) => v.key)]);
    VARS.forEach((v, i) => {
      rows.push([v.key, ...VARS.map((_, j) => (j <= i ? `${fmtSci(corr[i][j].r, 4)}${i === j ? "" : stars(corr[i][j].p)}` : ""))]);
      rows.push(["", ...VARS.map((_, j) => (j < i ? `(${fmtSci(corr[i][j].p, 4)})` : ""))]);
    });
    rows.push(["*** p<0.01", "** p<0.05", "* p<0.1"]);
    rows.push([]);
    rows.push(["3-jadval. OLS regressiya natijalari (bog‘liq o‘zgaruvchi: ln_foyda)"]);
    rows.push(["O‘zgaruvchi", "Coef.", "Std. Err.", "t", "P>|t|", "[95% Conf.", "Interval]"]);
    model.coefficients.forEach((c) =>
      rows.push([c.name, `${fmtSci(c.coef, 4)}${stars(c.p)}`, fmtSci(c.se, 4), fmtSci(c.t, 2), fmtP(c.p), fmtSci(c.ciLow, 4), fmtSci(c.ciHigh, 4)]),
    );
    rows.push(["Number of obs", model.n]);
    rows.push([`F(${model.dfModel}, ${model.dfResid})`, fmtSci(model.fStat, 2)]);
    rows.push(["Prob > F", fmtP(model.fPValue)]);
    rows.push(["R-squared", fmtSci(model.r2, 4)]);
    rows.push(["Adj R-squared", fmtSci(model.adjR2, 4)]);
    rows.push(["Root MSE", fmtSci(model.rootMse, 4)]);
    downloadCsv("finpulse_ekonometrik_natijalar.csv", rows);
  };

  const exportDataset = () => {
    const header = ["id", "yil", "hudud", "tarmoq", ...VARS.map((v) => v.key)];
    downloadCsv("finpulse_panel_N208.csv", [header, ...PANEL_DATA.map((r) => [r.id, r.yil, r.hudud, r.tarmoq, ...VARS.map((v) => r[v.key])])]);
  };

  const xLabel = VARS.find((v) => v.key === xVar)?.key ?? xVar;

  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        eyebrow="2-shakl · Ekonometrik tahlil (Stata/Python modeli)"
        title="AI joriy etishning KOB rentabelligiga ta’siri"
        description="Barcha jadvallar brauzerda TypeScript ekonometrika dvigateli orqali hisoblanadi (Stata: summarize, pwcorr, sig star(.1), regress)."
      >
        <div className="flex flex-wrap gap-2">
          <button onClick={exportDataset} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-800 hover:bg-slate-50">
            <Database className="h-4 w-4" /> Datasetni yuklab olish
          </button>
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg bg-navy-800 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-navy-700">
            <Download className="h-4 w-4" /> Natijalarni CSV yuklab olish
          </button>
        </div>
      </PageHeader>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Kuzatuvlar soni (N)", v: String(model.n) },
          { k: "Korxonalar × yillar", v: `${firms} × ${years.length} (${years[0]}–${years[years.length - 1]})` },
          { k: "R² / Adj. R²", v: `${fmtSci(model.r2, 3)} / ${fmtSci(model.adjR2, 3)}` },
          { k: `F(${model.dfModel}, ${model.dfResid})`, v: `${fmtSci(model.fStat, 2)}  (p ${model.fPValue < 0.001 ? "< 0.001" : "= " + fmtP(model.fPValue)})` },
        ].map((x) => (
          <Card key={x.k} className="p-4">
            <p className="text-xs font-medium text-slate-500">{x.k}</p>
            <p className="tabular mt-1 text-lg font-bold text-navy-950">{x.v}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="1-jadval. Tasviriy statistika" subtitle=". summarize ln_foyda ai_indeks ln_invest kassa_uzilish xodimlar_soni, detail" icon={<Table2 className="h-4 w-4" />} />
          <div className="overflow-x-auto p-5">
            <table className="stata-table">
              <thead>
                <tr>
                  <th>O‘zgaruvchi</th>
                  <th>N</th>
                  <th>Mean</th>
                  <th>SD</th>
                  <th>Min</th>
                  <th>Median</th>
                  <th>Max</th>
                </tr>
              </thead>
              <tbody>
                {descriptive.map((d) => (
                  <tr key={d.variable}>
                    <td className="font-semibold text-navy-900">{d.variable}</td>
                    <td>{d.n}</td>
                    <td>{fmtSci(d.mean)}</td>
                    <td>{fmtSci(d.sd)}</td>
                    <td>{fmtSci(d.min)}</td>
                    <td>{fmtSci(d.median)}</td>
                    <td>{fmtSci(d.max)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-4 grid gap-1 text-[11.5px] text-slate-500">
              {VARS.map((v) => (
                <div key={v.key}>
                  <dt className="inline font-mono font-semibold text-navy-800">{v.key}</dt> — <dd className="inline">{v.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Card>

        <Card>
          <CardHeader title="2-jadval. Korrelyatsion tahlil (Pairwise correlations)" subtitle=". pwcorr ln_foyda ai_indeks ln_invest kassa_uzilish xodimlar_soni, sig star(.1)" icon={<Sigma className="h-4 w-4" />} />
          <div className="overflow-x-auto p-5">
            <table className="stata-table">
              <thead>
                <tr>
                  <th>Variables</th>
                  {VARS.map((v, i) => (
                    <th key={v.key}>({i + 1})</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {VARS.map((v, i) => (
                  <tr key={v.key}>
                    <td className="font-semibold text-navy-900">
                      ({i + 1}) {v.key}
                    </td>
                    {VARS.map((w, j) => (
                      <td key={w.key} className="align-top">
                        {j <= i ? (
                          <>
                            <div className={i !== j && corr[i][j].p < 0.1 ? "font-semibold text-navy-900" : ""}>
                              {fmtSci(corr[i][j].r)}
                              {i !== j ? <span className="text-rose-600">{stars(corr[i][j].p)}</span> : null}
                            </div>
                            {i !== j ? <div className="text-[11px] text-slate-400">({fmtSci(corr[i][j].p)})</div> : null}
                          </>
                        ) : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[11.5px] text-slate-500">Qavs ichida — p-value. *** p&lt;0.01, ** p&lt;0.05, * p&lt;0.1</p>
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title="3-jadval. OLS regressiya natijalari"
            subtitle=". regress ln_foyda ai_indeks ln_invest kassa_uzilish xodimlar_soni"
            icon={<Terminal className="h-4 w-4" />}
            action={<Badge tone="navy">Bog‘liq o‘zgaruvchi: ln_foyda</Badge>}
          />
          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_280px]">
            <div className="overflow-x-auto">
              <table className="stata-table">
                <thead>
                  <tr>
                    <th>ln_foyda</th>
                    <th>Coef.</th>
                    <th>Std. Err.</th>
                    <th>t</th>
                    <th>P&gt;|t|</th>
                    <th>[95% Conf.</th>
                    <th>Interval]</th>
                  </tr>
                </thead>
                <tbody>
                  {model.coefficients.map((c) => (
                    <tr key={c.name}>
                      <td className="font-semibold text-navy-900">{c.name}</td>
                      <td className="font-semibold text-navy-900">
                        {fmtSci(c.coef, 4)}
                        <span className="text-rose-600">{stars(c.p)}</span>
                      </td>
                      <td>{fmtSci(c.se, 4)}</td>
                      <td>{fmtSci(c.t, 2)}</td>
                      <td>{fmtP(c.p)}</td>
                      <td>{fmtSci(c.ciLow, 4)}</td>
                      <td>{fmtSci(c.ciHigh, 4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rounded-xl bg-navy-950 p-4 font-mono text-[12px] leading-6 text-navy-100">
              {[
                ["Number of obs", String(model.n)],
                [`F(${model.dfModel}, ${model.dfResid})`, fmtSci(model.fStat, 2)],
                ["Prob > F", fmtP(model.fPValue)],
                ["R-squared", fmtSci(model.r2, 4)],
                ["Adj R-squared", fmtSci(model.adjR2, 4)],
                ["Root MSE", fmtSci(model.rootMse, 4)],
                ["SS Model", fmtSci(model.ssModel, 3)],
                ["SS Residual", fmtSci(model.ssResid, 3)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <span className="text-navy-300">{k}</span>
                  <span className="text-white">= {v}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="border-t border-slate-100 px-5 py-4 text-[13px] leading-relaxed text-slate-600">
            <b className="text-navy-900">Talqin:</b> boshqa omillar o‘zgarmagan holda AI joriy etish indeksining 0,1 punktga oshishi sof foydani taxminan{" "}
            <b>{fmtSci((Math.exp(model.coefficients[0].coef * 0.1) - 1) * 100, 1)}%</b> ga oshiradi (p {model.coefficients[0].p < 0.01 ? "< 0.01" : "= " + fmtP(model.coefficients[0].p)}). Har bir qo‘shimcha kassa uzilishi holati foydani{" "}
            <b>{fmtSci((1 - Math.exp(model.coefficients[2].coef)) * 100, 1)}%</b> ga kamaytiradi. Model sof foyda variatsiyasining <b>{fmtSci(model.r2 * 100, 1)}%</b> ini tushuntiradi —{" "}
            {model.coefficients[0].coef > 0 && model.coefficients[0].p < 0.05 && model.coefficients[2].coef < 0 ? (
              <>
                H<sub>1</sub> gipotezasi tasdiqlanadi (H<sub>0</sub> rad etiladi).
              </>
            ) : (
              <>
                H<sub>1</sub> gipotezasi to‘liq tasdiqlanmaydi.
              </>
            )}
          </div>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader
            title="Regressiya grafigi: ln_foyda va tanlangan omil"
            subtitle={`Trend: ln_foyda = ${fmtSci(scatter.intercept, 3)} ${scatter.slope >= 0 ? "+" : "−"} ${fmtSci(Math.abs(scatter.slope), 3)} × ${xLabel}`}
            icon={<FlaskConical className="h-4 w-4" />}
            action={
              <select
                value={xVar}
                onChange={(e) => setXVar(e.target.value as VarKey)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-navy-900 outline-none focus:ring-2 focus:ring-navy-100"
              >
                {REGRESSORS.map((k) => (
                  <option key={k} value={k}>
                    X: {k}
                  </option>
                ))}
              </select>
            }
          />
          <div className="p-4">
            {!mounted ? (
              <ChartSkeleton height={360} />
            ) : (
              <ResponsiveContainer width="100%" height={360}>
                <ComposedChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    dataKey="x"
                    domain={["auto", "auto"]}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    label={{ value: xLabel, position: "insideBottom", offset: -5, fill: "#475569", fontSize: 12 }}
                  />
                  <YAxis type="number" domain={["auto", "auto"]} tick={{ fill: "#64748b", fontSize: 11 }} width={48} label={{ value: "ln_foyda", angle: -90, position: "insideLeft", fill: "#475569", fontSize: 12 }} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    formatter={(value) => (typeof value === "number" ? value.toFixed(3) : String(value))}
                    labelFormatter={(label) => `${xLabel} = ${typeof label === "number" ? label.toFixed(3) : String(label)}`}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} iconType="circle" />
                  <Scatter name={`Kuzatuvlar (N = ${scatter.points.length})`} data={scatter.points} dataKey="y" fill="#2f56a6" fillOpacity={0.55} isAnimationActive={false} />
                  <Line name="OLS trend chizig‘i" data={scatter.trend} dataKey="trend" type="linear" stroke="#e11d48" strokeWidth={2.5} dot={false} isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
