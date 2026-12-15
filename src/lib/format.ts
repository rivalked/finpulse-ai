/** Raqamlarni o'zbekcha formatlash: minglik ajratuvchi — bo'shliq, kasr — vergul. */
export function fmtNum(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  const neg = value < 0;
  const fixed = Math.abs(value).toFixed(digits);
  const [int, frac] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${neg ? "−" : ""}${grouped}${frac ? "," + frac : ""}`;
}

export function fmtSigned(value: number, digits = 1, suffix = "%"): string {
  if (!Number.isFinite(value)) return "—";
  return `${value > 0 ? "+" : ""}${fmtNum(value, digits)}${suffix}`;
}

export function pctChange(current: number, previous: number): number {
  if (!Number.isFinite(previous) || previous === 0) return NaN;
  return ((current - previous) / Math.abs(previous)) * 100;
}

/** Ilmiy jadvallar uchun (Stata uslubi): nuqta bilan kasr. */
export function fmtSci(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return ".";
  return value.toFixed(digits);
}

/** CSV faylni brauzerda yuklab olish (Excel uchun UTF-8 BOM bilan). */
export function downloadCsv(filename: string, rows: (string | number)[][]): void {
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
