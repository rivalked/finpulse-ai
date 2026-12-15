/**
 * FinPulse AI — statik ma'lumotlar bazasi (DB va backend talab qilinmaydi).
 *
 * Makro ko'rsatkichlar: O'zbekiston Respublikasi Markaziy banki (cbu.uz) va
 * Milliy statistika qo'mitasi (stat.uz) e'lon qilgan rasmiy yillik qiymatlar asosida.
 * 2025-yil — dastlabki baho, 2026-yil — prognoz.
 * Hududiy KB ko'rsatkichlari va "namunaviy KOB" daromadi — Stat.uz hududiy
 * statistikasi asosida kalibrlangan taxminiy qiymatlar (o'quv-tadqiqot modeli uchun).
 */

export { PANEL_DATA } from "./panel";
export type { PanelRow } from "./panel";

export interface MacroYear {
  year: number;
  /** Iste'mol narxlari inflyatsiyasi, yil oxiri, % (CBU) */
  inflation: number;
  /** YaIM real o'sishi, % (Stat.uz) */
  gdpGrowth: number;
  /** CBU asosiy stavkasi, yil oxiri, % */
  policyRate: number;
  /** USD/UZS o'rtacha yillik kurs (CBU) */
  usdRate: number;
  status: "rasmiy" | "baho" | "prognoz";
}

export const MACRO: MacroYear[] = [
  { year: 2019, inflation: 15.2, gdpGrowth: 6.0, policyRate: 16.0, usdRate: 8837, status: "rasmiy" },
  { year: 2020, inflation: 11.1, gdpGrowth: 2.0, policyRate: 14.0, usdRate: 10055, status: "rasmiy" },
  { year: 2021, inflation: 10.0, gdpGrowth: 7.4, policyRate: 14.0, usdRate: 10610, status: "rasmiy" },
  { year: 2022, inflation: 12.3, gdpGrowth: 5.7, policyRate: 15.0, usdRate: 11050, status: "rasmiy" },
  { year: 2023, inflation: 8.8, gdpGrowth: 6.3, policyRate: 14.0, usdRate: 11734, status: "rasmiy" },
  { year: 2024, inflation: 9.8, gdpGrowth: 6.5, policyRate: 13.5, usdRate: 12652, status: "rasmiy" },
  { year: 2025, inflation: 7.3, gdpGrowth: 7.7, policyRate: 14.0, usdRate: 12480, status: "baho" },
  { year: 2026, inflation: 6.5, gdpGrowth: 6.8, policyRate: 14.0, usdRate: 12600, status: "prognoz" },
];

export const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

export type SeasonProfile = "savdo" | "agro" | "sanoat" | "turizm";

export interface Region {
  id: string;
  name: string;
  /** Kichik biznesning YaHMdagi ulushi, % (taxminiy, Stat.uz) */
  smeShare: number;
  /** Faol KOB subyektlari soni, ming (taxminiy) */
  activeSme: number;
  /** Namunaviy KOB yillik tushumi, 2019-yil, mln so'm */
  baseRevenue2019: number;
  /** Debitorlik qarzining o'rtacha aylanish muddati (DSO), kun */
  dso: number;
  /** Hududning iqtisodiy o'sishi bo'yicha qo'shimcha premiya, p.p. */
  growthPremium: number;
  season: SeasonProfile;
}

export const REGIONS: Region[] = [
  { id: "toshkent-sh", name: "Toshkent sh.", smeShare: 42.1, activeSme: 118.4, baseRevenue2019: 2150, dso: 52, growthPremium: 1.2, season: "savdo" },
  { id: "toshkent-v", name: "Toshkent vil.", smeShare: 51.3, activeSme: 41.7, baseRevenue2019: 1460, dso: 48, growthPremium: 0.6, season: "sanoat" },
  { id: "samarqand", name: "Samarqand", smeShare: 74.2, activeSme: 36.9, baseRevenue2019: 1180, dso: 46, growthPremium: 0.8, season: "turizm" },
  { id: "fargona", name: "Farg‘ona", smeShare: 70.6, activeSme: 33.5, baseRevenue2019: 1090, dso: 47, growthPremium: 0.3, season: "sanoat" },
  { id: "andijon", name: "Andijon", smeShare: 71.4, activeSme: 29.8, baseRevenue2019: 1120, dso: 45, growthPremium: 0.4, season: "sanoat" },
  { id: "namangan", name: "Namangan", smeShare: 73.8, activeSme: 28.1, baseRevenue2019: 980, dso: 49, growthPremium: 0.5, season: "savdo" },
  { id: "buxoro", name: "Buxoro", smeShare: 66.9, activeSme: 22.6, baseRevenue2019: 1040, dso: 44, growthPremium: 0.2, season: "turizm" },
  { id: "qashqadaryo", name: "Qashqadaryo", smeShare: 62.5, activeSme: 24.3, baseRevenue2019: 960, dso: 50, growthPremium: 0.1, season: "agro" },
  { id: "surxondaryo", name: "Surxondaryo", smeShare: 77.9, activeSme: 21.2, baseRevenue2019: 870, dso: 53, growthPremium: 0.0, season: "agro" },
  { id: "xorazm", name: "Xorazm", smeShare: 75.4, activeSme: 19.6, baseRevenue2019: 900, dso: 47, growthPremium: 0.3, season: "agro" },
  { id: "navoiy", name: "Navoiy", smeShare: 31.8, activeSme: 14.9, baseRevenue2019: 1230, dso: 43, growthPremium: 0.4, season: "sanoat" },
  { id: "jizzax", name: "Jizzax", smeShare: 68.7, activeSme: 13.8, baseRevenue2019: 850, dso: 51, growthPremium: 0.6, season: "agro" },
  { id: "sirdaryo", name: "Sirdaryo", smeShare: 58.2, activeSme: 10.4, baseRevenue2019: 820, dso: 52, growthPremium: 0.2, season: "agro" },
  { id: "qoraqalpogiston", name: "Qoraqalpog‘iston Resp.", smeShare: 54.6, activeSme: 16.7, baseRevenue2019: 790, dso: 55, growthPremium: -0.2, season: "agro" },
];

/** Oylik mavsumiylik indekslari (o'rtacha = 1). */
export const SEASONALITY: Record<SeasonProfile, number[]> = {
  //       Yan   Fev   Mar   Apr   May   Iyn   Iyl   Avg   Sen   Okt   Noy   Dek
  savdo: [0.78, 0.8, 0.95, 0.98, 1.0, 0.94, 0.9, 0.96, 1.05, 1.1, 1.18, 1.36],
  agro: [0.62, 0.66, 0.82, 0.92, 1.0, 1.02, 1.06, 1.14, 1.32, 1.38, 1.14, 0.92],
  sanoat: [0.82, 0.86, 0.98, 1.02, 1.04, 0.98, 0.92, 0.96, 1.06, 1.1, 1.08, 1.18],
  turizm: [0.66, 0.7, 0.9, 1.12, 1.24, 1.12, 1.0, 1.04, 1.2, 1.18, 0.98, 0.86],
};

export const MONTHS = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];
export const MONTHS_FULL = [
  "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentyabr", "Oktyabr", "Noyabr", "Dekabr",
];

/** Namunaviy CSV (foydalanuvchi o'z faylini shu formatda yuklaydi). */
export const SAMPLE_CSV = `oy,tushum,xarajat
1,96.4,88.1
2,101.2,90.4
3,118.7,97.2
4,124.3,101.6
5,127.9,104.8
6,119.5,101.3
7,113.2,99.7
8,121.0,102.9
9,134.6,108.5
10,141.8,111.4
11,150.2,115.0
12,173.5,124.2
`;
