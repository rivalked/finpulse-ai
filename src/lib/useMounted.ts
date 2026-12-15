"use client";
import { useEffect, useState } from "react";

/** Recharts grafiklarini faqat brauzerda chizish uchun (SSR ogohlantirishlarisiz). */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
