import type { Metadata } from "next";
import { StartupPlanView } from "@/components/StartupPlanView";

export const metadata: Metadata = { title: "Startap moliyaviy rejasi — FinPulse AI" };

export default function Page() {
  return <StartupPlanView />;
}
