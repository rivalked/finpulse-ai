/**
 * FinPulse AI — "What-if" simulyatsiya dvigateli.
 * Namunaviy KOBning 12 oylik pul oqimini ikki ssenariyda hisoblaydi:
 *  1) AIsiz (an'anaviy boshqaruv)
 *  2) FinPulse AI bilan (avtomatlashtirish, zaxira va debitorlikni optimallashtirish)
 */
import { MACRO, MONTHS, MONTHS_FULL, REGIONS, SEASONALITY, type Region } from "@/data/dataset";

export interface Levers {
  /** AI avtomatlashtirish darajasi, 0–100 % */
  automation: number;
  /** Ombor zaxiralarini optimallashtirish, 0–50 % */
  inventory: number;
  /** Debitorlik qarzini qisqartirish, 0–50 % */
  receivables: number;
}

export const DEFAULT_LEVERS: Levers = { automation: 60, inventory: 25, receivables: 30 };
export const ZERO_LEVERS: Levers = { automation: 0, inventory: 0, receivables: 0 };

/** Bir oylik bazaviy ma'lumot (mln so'm). */
export interface BaseMonth {
  revenue: number;
  /** O'zgaruvchan xarajat (tannarx) */
  variableCost: number;
  /** Doimiy operatsion xarajat (ish haqi, ijara, kommunal) */
  fixedCost: number;
}

export interface MonthResult {
  month: string;
  monthFull: string;
  revenueTrad: number;
  revenueAi: number;
  costTrad: number;
  costAi: number;
  netCashTrad: number;
  netCashAi: number;
  balanceTrad: number;
  balanceAi: number;
  profitAi: number;
}

export interface ScenarioTotals {
  revenue: number;
  costs: number;
  netProfit: number;
  minBalance: number;
  gapMonths: number;
  risk: number;
  dsoDays: number;
}

export interface SimulationResult {
  months: MonthResult[];
  trad: ScenarioTotals;
  ai: ScenarioTotals;
  /** AI samarasi: sof foydaning AIsiz ssenariyga nisbatan o'sishi, % */
  aiEffect: number;
  releasedCash: number;
  worstMonthTrad: number;
  worstMonthAi: number;
  openingBalance: number;
  baseDso: number;
}

const PROFIT_TAX = 0.15; // Foyda solig'i stavkasi (O'zR Soliq kodeksi)
const FINPULSE_FEE = 1.2; // FinPulse AI obunasi, mln so'm / oy

/** Hudud va yil bo'yicha namunaviy KOBning 12 oylik bazaviy ma'lumotlari. */
export function buildRegionBase(region: Region, year: number): BaseMonth[] {
  let revenue = region.baseRevenue2019;
  for (const m of MACRO) {
    if (m.year > 2019 && m.year <= year) {
      revenue *= (1 + (m.gdpGrowth + region.growthPremium) / 100) * (1 + m.inflation / 100);
    }
  }
  const season = SEASONALITY[region.season];
  const monthly = revenue / 12;
  // 2020-yil: pandemiya ta'siri (II chorakda keskin pasayish)
  const covid = year === 2020 ? [1, 1, 0.92, 0.62, 0.7, 0.86, 0.95, 1, 1.04, 1.06, 1.08, 1.1] : new Array(12).fill(1);
  return season.map((s, i) => {
    const rev = monthly * s * covid[i];
    return { revenue: rev, variableCost: rev * 0.63, fixedCost: monthly * 0.255 };
  });
}

/** Foydalanuvchi CSV fayli asosidagi bazaviy ma'lumot. */
export function buildCsvBase(rows: { revenue: number; cost: number }[]): BaseMonth[] {
  return rows.slice(0, 12).map((r) => ({ revenue: r.revenue, variableCost: r.cost * 0.72, fixedCost: r.cost * 0.28 }));
}

function riskFromBalance(minBalance: number, avgMonthlyCost: number, gapMonths: number): number {
  // Logistik funksiya: minimal qoldiq / o'rtacha oylik xarajat nisbatiga bog'liq ehtimollik
  const z = (minBalance / Math.max(avgMonthlyCost, 1e-6)) * 3.2 - 0.15 * gapMonths;
  const risk = 100 / (1 + Math.exp(z * 1.0 + 0.6));
  return Math.max(1, Math.min(99, risk));
}

export function simulate(base: BaseMonth[], levers: Levers, baseDso: number): SimulationResult {
  const a = levers.automation / 100;
  const inv = levers.inventory / 100;
  const ar = levers.receivables / 100;
  const n = base.length;
  const annualRevenue = base.reduce((s, m) => s + m.revenue, 0);
  const avgFixed = base.reduce((s, m) => s + m.fixedCost, 0) / n;
  const aiActive = a + inv + ar > 0;

  // Debitorlik: shu oyda to'lanmay qoladigan ulush
  const lagTrad = Math.min(0.85, (baseDso / 45) * 0.42);
  const dsoAi = baseDso * (1 - ar);
  const lagAi = Math.min(0.85, (dsoAi / 45) * 0.42);

  let peak = 0;
  for (let i = 1; i < n; i++) if (base[i].revenue > base[peak].revenue) peak = i;
  const lumpMonth = (peak - 2 + n) % n;
  const lump = (annualRevenue / n) * 0.9;

  let prevRecT = base[n - 1].revenue * lagTrad * 0.85;
  let prevRecA = base[n - 1].revenue * lagAi * 0.85;
  const totalsT = { rev: 0, cost: 0, minBal: Infinity, gaps: 0, worst: 0 };
  const totalsA = { rev: 0, cost: 0, minBal: Infinity, gaps: 0, worst: 0 };
  const flows: { revT: number; revA: number; costT: number; costA: number; netT: number; netA: number }[] = [];

  for (let i = 0; i < n; i++) {
    const m = base[i];
    // Zaxira: mavsum cho'qqisidan 2 oy oldin yirik xarid (pul chiqimi), keyingi 3 oyda sotuv orqali qaytadi
    const offset = (i - lumpMonth + n) % n;
    const stockBuild = offset === 0 ? lump : 0;
    const stockRelease = offset >= 1 && offset <= 3 ? lump / 3 : 0;

    // --- AIsiz ssenariy ---
    const revT = m.revenue;
    const cashInT = revT * (1 - lagTrad) + prevRecT;
    prevRecT = revT * lagTrad;
    const quarterlyTax = (i + 1) % 3 === 0 ? Math.max(0, annualRevenue * 0.0045) : 0;
    const costT = m.variableCost + m.fixedCost;
    const cashOutT = costT + stockBuild - stockRelease + quarterlyTax;
    const netT = cashInT - cashOutT;

    // --- FinPulse AI ssenariy ---
    const revA = m.revenue * (1 + 0.055 * a); // talabni prognozlash, narx optimallashtirish
    const cashInA = revA * (1 - lagAi) + prevRecA;
    prevRecA = revA * lagAi;
    const varA = m.variableCost * (1 + 0.055 * a) * (1 - 0.035 * inv * 2); // saqlash xarajatlari tejami
    const fixA = m.fixedCost * (1 - 0.16 * a) + (aiActive ? FINPULSE_FEE : 0);
    const costA = varA + fixA;
    const smoothing = 1 - 0.6 * a; // Prophet prognozi bilan xaridlarni tekislash
    const stockA = stockBuild * (1 - inv) * smoothing - stockRelease * (1 - inv) * smoothing;
    const cashOutA = costA + stockA + quarterlyTax;
    const netA = cashInA - cashOutA;
    flows.push({ revT, revA, costT, costA, netT, netA });
  }

  // Boshlang'ich qoldiq: an'anaviy boshqaruvda eng past nuqta hududning DSO va mavsumiylik
  // darajasiga mos keladigan kassa uzilishini (−k × o'rtacha oylik doimiy xarajat) beradigan qilib kalibrlanadi.
  // Egasining pul olishi (dividend): an'anaviy ssenariydagi yillik sof pul oqimi teng ulushlarda olinadi
  const ownerDraw = Math.max(0, flows.reduce((sum, f) => sum + f.netT, 0) / n);
  for (const f of flows) {
    f.netT -= ownerDraw;
    f.netA -= ownerDraw;
  }
  let raw = 0;
  let rawMin = Infinity;
  for (const f of flows) {
    raw += f.netT;
    rawMin = Math.min(rawMin, raw);
  }
  const k = 1.3 + Math.max(0, baseDso - 42) * 0.08;
  const openingBalance = Math.max(avgFixed * 0.1, -k * avgFixed - rawMin);
  let balT = openingBalance;
  let balA = openingBalance;
  const months: MonthResult[] = [];

  for (let i = 0; i < n; i++) {
    const { revT, revA, costT, costA, netT, netA } = flows[i];
    balT += netT;
    balA += netA;
    totalsT.rev += revT;
    totalsT.cost += costT;
    totalsA.rev += revA;
    totalsA.cost += costA;
    if (balT < totalsT.minBal) {
      totalsT.minBal = balT;
      totalsT.worst = i;
    }
    if (balA < totalsA.minBal) {
      totalsA.minBal = balA;
      totalsA.worst = i;
    }
    if (balT < 0) totalsT.gaps++;
    if (balA < 0) totalsA.gaps++;

    const preTaxA = revA - costA;
    months.push({
      month: MONTHS[i % 12],
      monthFull: MONTHS_FULL[i % 12],
      revenueTrad: revT,
      revenueAi: revA,
      costTrad: costT,
      costAi: costA,
      netCashTrad: netT,
      netCashAi: netA,
      balanceTrad: balT,
      balanceAi: balA,
      profitAi: preTaxA > 0 ? preTaxA * (1 - PROFIT_TAX) : preTaxA,
    });
  }

  const avgCost = totalsT.cost / n;
  const profit = (rev: number, cost: number) => {
    const pre = rev - cost;
    return pre > 0 ? pre * (1 - PROFIT_TAX) : pre;
  };
  const trad: ScenarioTotals = {
    revenue: totalsT.rev,
    costs: totalsT.cost,
    netProfit: profit(totalsT.rev, totalsT.cost),
    minBalance: totalsT.minBal,
    gapMonths: totalsT.gaps,
    risk: riskFromBalance(totalsT.minBal, avgCost, totalsT.gaps),
    dsoDays: baseDso,
  };
  const ai: ScenarioTotals = {
    revenue: totalsA.rev,
    costs: totalsA.cost,
    netProfit: profit(totalsA.rev, totalsA.cost),
    minBalance: totalsA.minBal,
    gapMonths: totalsA.gaps,
    risk: riskFromBalance(totalsA.minBal, avgCost, totalsA.gaps),
    dsoDays: dsoAi,
  };

  return {
    months,
    trad,
    ai,
    aiEffect: trad.netProfit !== 0 ? ((ai.netProfit - trad.netProfit) / Math.abs(trad.netProfit)) * 100 : 0,
    releasedCash: (annualRevenue / 365) * (baseDso - dsoAi),
    worstMonthTrad: totalsT.worst,
    worstMonthAi: totalsA.worst,
    openingBalance,
    baseDso,
  };
}

export function simulateRegion(regionId: string, year: number, levers: Levers): SimulationResult {
  const region = REGIONS.find((r) => r.id === regionId) ?? REGIONS[0];
  return simulate(buildRegionBase(region, year), levers, region.dso);
}

/* ------------------------------------------------------------------ */
/*  AI tavsiyalar                                                      */
/* ------------------------------------------------------------------ */

export type RecommendationLevel = "xavf" | "ogohlantirish" | "ijobiy";

export interface Recommendation {
  level: RecommendationLevel;
  title: string;
  text: string;
  priority: number;
}

const f1 = (x: number) => x.toFixed(1).replace(".", ",");

export function buildRecommendations(sim: SimulationResult, levers: Levers): Recommendation[] {
  const out: Recommendation[] = [];
  const worstT = MONTHS_FULL[sim.worstMonthTrad];
  const worstA = MONTHS_FULL[sim.worstMonthAi];

  if (sim.ai.minBalance < 0) {
    out.push({
      level: "xavf",
      title: "Kassa uzilishi hali ham saqlanmoqda",
      text: `${worstA} oyida qoldiq ${f1(sim.ai.minBalance)} mln so‘mgacha tushadi. Kamida ${f1(
        Math.abs(sim.ai.minBalance) * 1.15,
      )} mln so‘mlik qisqa muddatli kredit liniyasini oldindan oching yoki xaridlarni keyingi oyga ko‘chiring.`,
      priority: 100,
    });
  } else if (sim.trad.minBalance < 0) {
    out.push({
      level: "ijobiy",
      title: "Kassa uzilishi bartaraf etildi",
      text: `An’anaviy boshqaruvda ${worstT} oyida ${f1(sim.trad.minBalance)} mln so‘m kamomad kutilgan edi. FinPulse AI ssenariysida eng past qoldiq +${f1(
        sim.ai.minBalance,
      )} mln so‘m — kredit olishga ehtiyoj yo‘q.`,
      priority: 60,
    });
  }

  if (levers.receivables < 20) {
    out.push({
      level: "ogohlantirish",
      title: "Debitorlik qarzi aylanmani sekinlashtirmoqda",
      text: `DSO ${Math.round(sim.baseDso)} kun. Avtomatik eslatmalar va 2% erta to‘lov chegirmasi bilan uni 25–30% ga qisqartirish ${f1((sim.trad.revenue / 365) * sim.baseDso * 0.28)} mln so‘m aylanma mablag‘ni bo‘shatadi.`,
      priority: 80 - levers.receivables,
    });
  } else {
    out.push({
      level: "ijobiy",
      title: "Debitorlik siyosati samarali",
      text: `DSO ${Math.round(sim.baseDso)} kundan ${Math.round(sim.ai.dsoDays)} kunga qisqardi va ${f1(
        sim.releasedCash,
      )} mln so‘m pul mablag‘i aylanmaga qaytdi. Mijozlarni to‘lov intizomi bo‘yicha AI-skoring asosida segmentlang.`,
      priority: 40,
    });
  }

  if (levers.inventory < 15) {
    out.push({
      level: "ogohlantirish",
      title: "Ombor zaxiralari ortiqcha",
      text: `Mavsum oldidan xaridlar ${worstT} oyida pul oqimini siqib qo‘ymoqda. XGBoost talab prognozi asosida xavfsizlik zaxirasini 20–30% ga kamaytiring (JIT yetkazib berish).`,
      priority: 75 - levers.inventory,
    });
  } else {
    out.push({
      level: "ijobiy",
      title: "Zaxiralar optimallashtirildi",
      text: `Zaxira darajasi ${levers.inventory}% ga kamaytirildi. Keyingi qadam: yetkazib beruvchilar bilan 30 kunlik kechiktirilgan to‘lov (DPO) shartini kelishish.`,
      priority: 35,
    });
  }

  if (levers.automation < 40) {
    out.push({
      level: "ogohlantirish",
      title: "Avtomatlashtirish darajasi past",
      text: `Hisob-faktura, bank ko‘chirmalari va to‘lovlarni avtomatik moslashtirish doimiy xarajatlarni ${f1(16 * 0.6)}% gacha qisqartiradi. Avvalo buxgalteriya va xazina jarayonlaridan boshlang.`,
      priority: 70 - levers.automation / 2,
    });
  } else {
    out.push({
      level: "ijobiy",
      title: "AI avtomatlashtirish natija bermoqda",
      text: `Doimiy xarajatlar ${f1(16 * (levers.automation / 100))}% ga kamaydi, sof foyda AIsiz holatga nisbatan ${
        sim.aiEffect >= 0 ? "+" : ""
      }${f1(sim.aiEffect)}% o‘zgardi. Endi Prophet prognozini haftalik yangilash rejimiga o‘tkazing.`,
      priority: 30 + levers.automation / 10,
    });
  }

  return out.sort((x, y) => y.priority - x.priority).slice(0, 3);
}
