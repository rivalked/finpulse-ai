/**
 * FinPulse AI startapining 3 yillik moliyaviy rejasi (ming so'mda).
 * Barcha hisob-kitoblar oylik (36 oy) bajariladi va yillar bo'yicha jamlanadi.
 */

export interface StartupInputs {
  /** Oylik obuna narxi, ming so'm (bitta B2B mijoz uchun) */
  price: number;
  /** Yil oxiridagi faol mijozlar soni: 1-, 2-, 3-yil */
  clients: [number, number, number];
  /** Xodimlar soni: 1-, 2-, 3-yil */
  staff: [number, number, number];
  /** O'rtacha oylik ish haqi (bir xodim), ming so'm */
  salary: number;
  /** Ijtimoiy soliq stavkasi, % (O'zR: 12%) */
  socialTax: number;
  /** Bulut infratuzilmasi (GPU/CPU, saqlash), bir mijoz uchun oyiga, ming so'm */
  cloudPerClient: number;
  /** Bazaviy bulut xarajati (oyiga), ming so'm */
  cloudBase: number;
  /** Marketing va sotuv, tushumdan % */
  marketingPct: number;
  /** Doimiy marketing byudjeti (oyiga), ming so'm */
  marketingBase: number;
  /** Ofis, litsenziyalar va boshqa xarajatlar (oyiga), ming so'm */
  other: number;
  /** Boshlang'ich investitsiya (seed), ming so'm */
  investment: number;
  /** Foyda solig'i, % */
  profitTax: number;
}

export const DEFAULT_STARTUP: StartupInputs = {
  price: 1490,
  clients: [70, 260, 640],
  staff: [7, 12, 18],
  salary: 11000,
  socialTax: 12,
  cloudPerClient: 110,
  cloudBase: 6500,
  marketingPct: 12,
  marketingBase: 18000,
  other: 14000,
  investment: 1200000,
  profitTax: 15,
};

export interface StartupMonth {
  month: number;
  label: string;
  clients: number;
  revenue: number;
  payroll: number;
  socialTax: number;
  cloud: number;
  marketing: number;
  other: number;
  totalCost: number;
  ebit: number;
  tax: number;
  netProfit: number;
  cumulativeCash: number;
}

export interface StartupYear {
  year: number;
  clientsEnd: number;
  revenue: number;
  payroll: number;
  socialTax: number;
  cloud: number;
  grossProfit: number;
  grossMargin: number;
  marketing: number;
  other: number;
  ebit: number;
  tax: number;
  netProfit: number;
  netMargin: number;
  cumulativeNet: number;
  roi: number;
}

export interface StartupPlan {
  months: StartupMonth[];
  years: StartupYear[];
  /** Operatsion zararsizlik nuqtasi: oylik sof foyda ≥ 0 bo'lgan birinchi oy */
  breakEvenMonth: number | null;
  /** Investitsiyaning qaytish muddati (payback): jamg'arilgan pul ≥ 0 bo'lgan oy */
  paybackMonth: number | null;
  /** Zararsizlik nuqtasi mijozlar sonida (3-yil xarajat tuzilmasi bo'yicha) */
  breakEvenClients: number;
  roi3y: number;
  npv: number;
  /** Ichki daromadlilik me'yori (IRR), %; hisoblab bo'lmasa null */
  irr: number | null;
}

export function buildStartupPlan(inp: StartupInputs): StartupPlan {
  const months: StartupMonth[] = [];
  let cumulative = -inp.investment;
  let lossCarry = 0;
  let breakEvenMonth: number | null = null;
  let paybackMonth: number | null = null;

  for (let m = 0; m < 36; m++) {
    const y = Math.floor(m / 12);
    const startClients = y === 0 ? 0 : inp.clients[y - 1];
    const endClients = inp.clients[y];
    const progress = ((m % 12) + 1) / 12;
    const clients = Math.round(startClients + (endClients - startClients) * progress);

    // Xodimlar yil davomida bosqichma-bosqich yollanadi
    const prevStaff = y === 0 ? Math.max(3, Math.round(inp.staff[0] / 2)) : inp.staff[y - 1];
    const staff = Math.round(prevStaff + (inp.staff[y] - prevStaff) * Math.min(1, ((m % 12) + 1) / 6));

    const revenue = clients * inp.price;
    const payroll = staff * inp.salary;
    const socialTax = payroll * (inp.socialTax / 100);
    const cloud = inp.cloudBase + clients * inp.cloudPerClient;
    const marketing = inp.marketingBase + revenue * (inp.marketingPct / 100);
    const other = inp.other;
    const totalCost = payroll + socialTax + cloud + marketing + other;
    const ebit = revenue - totalCost;

    // Zararni keyingi davrlarga o'tkazish (soddalashtirilgan)
    let tax = 0;
    if (ebit > 0) {
      const taxable = Math.max(0, ebit - lossCarry);
      lossCarry = Math.max(0, lossCarry - ebit);
      tax = taxable * (inp.profitTax / 100);
    } else {
      lossCarry += -ebit;
    }
    const netProfit = ebit - tax;
    cumulative += netProfit;

    if (breakEvenMonth === null && netProfit >= 0 && m > 0) breakEvenMonth = m + 1;
    if (paybackMonth === null && cumulative >= 0) paybackMonth = m + 1;

    months.push({
      month: m + 1,
      label: `${y + 1}-y ${((m % 12) + 1).toString().padStart(2, "0")}`,
      clients,
      revenue,
      payroll,
      socialTax,
      cloud,
      marketing,
      other,
      totalCost,
      ebit,
      tax,
      netProfit,
      cumulativeCash: cumulative,
    });
  }

  const years: StartupYear[] = [];
  let cumulativeNet = 0;
  for (let y = 0; y < 3; y++) {
    const slice = months.slice(y * 12, y * 12 + 12);
    const sum = (k: keyof StartupMonth) => slice.reduce((s, r) => s + (r[k] as number), 0);
    const revenue = sum("revenue");
    const cloud = sum("cloud");
    const grossProfit = revenue - cloud;
    const netProfit = sum("netProfit");
    cumulativeNet += netProfit;
    years.push({
      year: y + 1,
      clientsEnd: inp.clients[y],
      revenue,
      payroll: sum("payroll"),
      socialTax: sum("socialTax"),
      cloud,
      grossProfit,
      grossMargin: revenue > 0 ? (grossProfit / revenue) * 100 : 0,
      marketing: sum("marketing"),
      other: sum("other"),
      ebit: sum("ebit"),
      tax: sum("tax"),
      netProfit,
      netMargin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
      cumulativeNet,
      roi: (cumulativeNet / inp.investment) * 100,
    });
  }

  // Zararsizlik nuqtasi (mijozlar soni): doimiy xarajatlar / bir mijozdan marjinal daromad
  const fixed = inp.staff[2] * inp.salary * (1 + inp.socialTax / 100) + inp.cloudBase + inp.marketingBase + inp.other;
  const contribution = inp.price * (1 - inp.marketingPct / 100) - inp.cloudPerClient;
  const breakEvenClients = contribution > 0 ? Math.ceil(fixed / contribution) : Infinity;

  // NPV (yillik 20% diskont stavkasi — O'zR venchur bozori uchun taxminiy)
  const rate = 0.2;
  const npv = -inp.investment + years.reduce((s, yr, i) => s + yr.netProfit / (1 + rate) ** (i + 1), 0);

  return {
    months,
    years,
    breakEvenMonth,
    paybackMonth,
    breakEvenClients,
    roi3y: (cumulativeNet / inp.investment) * 100,
    npv,
    irr: computeIrr([-inp.investment, ...years.map((yr) => yr.netProfit)]),
  };
}

/** IRR — bisektsiya usuli bilan. */
export function computeIrr(flows: number[]): number | null {
  const npvAt = (r: number) => flows.reduce((s, f, i) => s + f / (1 + r) ** i, 0);
  let lo = -0.99;
  let hi = 10;
  if (npvAt(lo) * npvAt(hi) > 0) return null;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (npvAt(lo) * npvAt(mid) <= 0) hi = mid;
    else lo = mid;
  }
  return ((lo + hi) / 2) * 100;
}
