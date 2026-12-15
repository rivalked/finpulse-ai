/**
 * FinPulse AI — ekonometrika dvigateli (sof TypeScript, tashqi kutubxonalarsiz).
 * Tasviriy statistika, Pirson korrelyatsiyasi (p-value bilan) va OLS regressiya
 * (Stata `regress` buyrug'i natijalariga mos formatda).
 */

/* ------------------------------------------------------------------ */
/*  Maxsus funksiyalar: log-gamma, to'liqsiz beta, t va F taqsimotlari */
/* ------------------------------------------------------------------ */

const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];

export function logGamma(z: number): number {
  if (z < 0.5) {
    return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - logGamma(1 - z);
  }
  const x0 = z - 1;
  let a = 0.99999999999980993;
  const t = x0 + 7.5;
  for (let i = 0; i < LANCZOS.length; i++) a += LANCZOS[i] / (x0 + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x0 + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Uzluksiz kasr (Numerical Recipes, betacf). */
function betaContinuedFraction(a: number, b: number, x: number): number {
  const MAX_ITER = 300;
  const EPS = 3e-14;
  const FPMIN = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAX_ITER; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}

/** Regulyarlashgan to'liqsiz beta funksiyasi I_x(a, b). */
export function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const lnBt = logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x);
  const bt = Math.exp(lnBt);
  if (x < (a + 1) / (a + b + 2)) return (bt * betaContinuedFraction(a, b, x)) / a;
  return 1 - (bt * betaContinuedFraction(b, a, 1 - x)) / b;
}

/** Ikki tomonlama p-value: Student t taqsimoti, df erkinlik darajasi. */
export function tTestPValue(t: number, df: number): number {
  if (!Number.isFinite(t)) return 0;
  const x = df / (df + t * t);
  return Math.min(1, Math.max(0, incompleteBeta(x, df / 2, 0.5)));
}

/** F taqsimotining o'ng dumi: P(F > f). */
export function fTestPValue(f: number, df1: number, df2: number): number {
  if (!Number.isFinite(f) || f <= 0) return f <= 0 ? 1 : 0;
  const x = df2 / (df2 + df1 * f);
  return Math.min(1, Math.max(0, incompleteBeta(x, df2 / 2, df1 / 2)));
}

/** t-kritik qiymat (ikki tomonlama, alpha) — bisektsiya usuli. */
export function tCritical(alpha: number, df: number): number {
  let lo = 0;
  let hi = 50;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (tTestPValue(mid, df) > alpha) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/* ------------------------------------------------------------------ */
/*  Tasviriy statistika                                                */
/* ------------------------------------------------------------------ */

export function mean(xs: number[]): number {
  if (xs.length === 0) return NaN;
  let s = 0;
  for (const x of xs) s += x;
  return s / xs.length;
}

/** Tanlanma standart chetlanish (n − 1), Stata `summarize` kabi. */
export function sd(xs: number[]): number {
  const n = xs.length;
  if (n < 2) return NaN;
  const m = mean(xs);
  let ss = 0;
  for (const x of xs) ss += (x - m) ** 2;
  return Math.sqrt(ss / (n - 1));
}

export function median(xs: number[]): number {
  if (xs.length === 0) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function min(xs: number[]): number {
  return xs.reduce((a, b) => (b < a ? b : a), Infinity);
}

export function max(xs: number[]): number {
  return xs.reduce((a, b) => (b > a ? b : a), -Infinity);
}

export interface DescriptiveRow {
  variable: string;
  n: number;
  mean: number;
  sd: number;
  min: number;
  median: number;
  max: number;
}

export function describe(variable: string, xs: number[]): DescriptiveRow {
  return { variable, n: xs.length, mean: mean(xs), sd: sd(xs), min: min(xs), median: median(xs), max: max(xs) };
}

/* ------------------------------------------------------------------ */
/*  Korrelyatsiya                                                      */
/* ------------------------------------------------------------------ */

export interface CorrelationResult {
  r: number;
  p: number;
  n: number;
}

export function pearson(x: number[], y: number[]): CorrelationResult {
  const n = Math.min(x.length, y.length);
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  const r = sxx === 0 || syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
  if (Math.abs(r) >= 1) return { r, p: 0, n };
  const t = r * Math.sqrt((n - 2) / (1 - r * r));
  return { r, p: tTestPValue(t, n - 2), n };
}

export function correlationMatrix(
  names: string[],
  columns: number[][],
): CorrelationResult[][] {
  return names.map((_, i) => names.map((__, j) => (i === j ? { r: 1, p: 0, n: columns[i].length } : pearson(columns[i], columns[j]))));
}

export function stars(p: number): string {
  if (p < 0.01) return "***";
  if (p < 0.05) return "**";
  if (p < 0.1) return "*";
  return "";
}

/* ------------------------------------------------------------------ */
/*  Matritsa amallari va OLS                                           */
/* ------------------------------------------------------------------ */

type Matrix = number[][];

function transpose(a: Matrix): Matrix {
  return a[0].map((_, j) => a.map((row) => row[j]));
}

function multiply(a: Matrix, b: Matrix): Matrix {
  const rows = a.length;
  const cols = b[0].length;
  const inner = b.length;
  const out: Matrix = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i++) {
    for (let k = 0; k < inner; k++) {
      const aik = a[i][k];
      for (let j = 0; j < cols; j++) out[i][j] += aik * b[k][j];
    }
  }
  return out;
}

/** Gauss–Jordan usulida teskari matritsa (qisman pivot bilan). */
export function invert(m: Matrix): Matrix {
  const n = m.length;
  const a = m.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    if (Math.abs(a[pivot][col]) < 1e-12) throw new Error("Matritsa singulyar (multikollinearlik)");
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const pv = a[col][col];
    for (let j = 0; j < 2 * n; j++) a[col][j] /= pv;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = a[r][col];
      if (factor === 0) continue;
      for (let j = 0; j < 2 * n; j++) a[r][j] -= factor * a[col][j];
    }
  }
  return a.map((row) => row.slice(n));
}

export interface OlsCoefficient {
  name: string;
  coef: number;
  se: number;
  t: number;
  p: number;
  ciLow: number;
  ciHigh: number;
}

export interface OlsResult {
  dependent: string;
  n: number;
  k: number;
  coefficients: OlsCoefficient[];
  r2: number;
  adjR2: number;
  fStat: number;
  fPValue: number;
  dfModel: number;
  dfResid: number;
  ssModel: number;
  ssResid: number;
  rootMse: number;
  fitted: number[];
  residuals: number[];
}

/**
 * Oddiy eng kichik kvadratlar (OLS): β = (X'X)⁻¹X'y.
 * Konstanta avtomatik qo'shiladi va jadval oxirida `_cons` sifatida chiqadi (Stata kabi).
 */
export function ols(dependent: string, y: number[], regressorNames: string[], regressors: number[][]): OlsResult {
  const n = y.length;
  const k = regressorNames.length + 1;
  const X: Matrix = y.map((_, i) => [...regressors.map((col) => col[i]), 1]);
  const Xt = transpose(X);
  const XtXInv = invert(multiply(Xt, X));
  const Xty = multiply(
    Xt,
    y.map((v) => [v]),
  );
  const beta = multiply(XtXInv, Xty).map((r) => r[0]);

  const fitted = X.map((row) => row.reduce((s, v, j) => s + v * beta[j], 0));
  const residuals = y.map((v, i) => v - fitted[i]);
  const yBar = mean(y);
  const ssResid = residuals.reduce((s, e) => s + e * e, 0);
  const ssTotal = y.reduce((s, v) => s + (v - yBar) ** 2, 0);
  const ssModel = ssTotal - ssResid;
  const dfModel = k - 1;
  const dfResid = n - k;
  const sigma2 = ssResid / dfResid;
  const r2 = 1 - ssResid / ssTotal;
  const adjR2 = 1 - ((1 - r2) * (n - 1)) / dfResid;
  const fStat = ssModel / dfModel / sigma2;
  const tc = tCritical(0.05, dfResid);

  const names = [...regressorNames, "_cons"];
  const coefficients = beta.map((b, j) => {
    const se = Math.sqrt(sigma2 * XtXInv[j][j]);
    const t = b / se;
    return { name: names[j], coef: b, se, t, p: tTestPValue(t, dfResid), ciLow: b - tc * se, ciHigh: b + tc * se };
  });

  return {
    dependent,
    n,
    k,
    coefficients,
    r2,
    adjR2,
    fStat,
    fPValue: fTestPValue(fStat, dfModel, dfResid),
    dfModel,
    dfResid,
    ssModel,
    ssResid,
    rootMse: Math.sqrt(sigma2),
    fitted,
    residuals,
  };
}

/** Oddiy chiziqli trend (bitta regressor) — scatter grafik uchun. */
export function simpleTrend(x: number[], y: number[]): { slope: number; intercept: number } {
  const mx = mean(x);
  const my = mean(y);
  let sxy = 0;
  let sxx = 0;
  for (let i = 0; i < x.length; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
  }
  const slope = sxx === 0 ? 0 : sxy / sxx;
  return { slope, intercept: my - slope * mx };
}

/** p-value ni Stata uslubida formatlash. */
export function fmtP(p: number): string {
  if (p < 0.001) return "0.000";
  return p.toFixed(3);
}
