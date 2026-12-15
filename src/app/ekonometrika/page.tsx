import type { Metadata } from "next";
import { Econometrics } from "@/components/Econometrics";

export const metadata: Metadata = { title: "Ekonometrik tahlil — FinPulse AI" };

export default function Page() {
  return <Econometrics />;
}
