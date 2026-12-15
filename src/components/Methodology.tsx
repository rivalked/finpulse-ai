import {
  ArrowRight,
  BookOpenCheck,
  BrainCircuit,
  Database,
  FileCheck2,
  FlaskConical,
  Gauge,
  Landmark,
  Lightbulb,
  LineChart,
  Scale,
  ShieldCheck,
  Target,
  TreePine,
} from "lucide-react";
import { Badge, Card, CardHeader, PageHeader } from "@/components/ui";

const PIPELINE = [
  {
    icon: <Database className="h-5 w-5" />,
    title: "1. Ma’lumotlar qatlami",
    text: "Bank ko‘chirmalari, e-faktura (ESF), 1C/ERP eksporti, CSV; makro omillar — CBU stavkasi, inflyatsiya, valyuta kursi (Stat.uz, CBU.uz).",
  },
  {
    icon: <LineChart className="h-5 w-5" />,
    title: "2. Prophet — pul oqimi prognozi",
    text: "y(t) = g(t) + s(t) + h(t) + ε: trend, yillik/haftalik mavsumiylik va O‘zbekiston bayramlari (Navro‘z, Ramazon/Qurbon hayiti) hisobga olinadi. Gorizont — 90 kun.",
  },
  {
    icon: <TreePine className="h-5 w-5" />,
    title: "3. XGBoost — kassa uzilishi xavfi",
    text: "Gradient boosting klassifikatori: DSO, DPO, zaxira aylanmasi, Prophet qoldiqlari, mavsumiylik va makro omillar asosida P(kassa uzilishi) ehtimolini baholaydi; SHAP bilan izohlanadi.",
  },
  {
    icon: <Gauge className="h-5 w-5" />,
    title: "4. Optimallashtirish va What-if",
    text: "Aylanma mablag‘ (zaxira, debitorlik, avtomatlashtirish) bo‘yicha ssenariylar; cheklovlar ostida minimal qoldiqni maksimallashtirish.",
  },
  {
    icon: <Lightbulb className="h-5 w-5" />,
    title: "5. AI tavsiyalar",
    text: "Qoidalar + model natijalari asosida o‘zbek tilida aniq harakat rejasi: kredit liniyasi, to‘lov kalendari, zaxira siyosati.",
  },
];

const LAWS = [
  {
    code: "PF-6079",
    date: "05.10.2020",
    title: "«Raqamli O‘zbekiston — 2030» strategiyasini tasdiqlash va uni samarali amalga oshirish chora-tadbirlari to‘g‘risida",
    role: "Iqtisodiyot tarmoqlari va KOBni raqamlashtirish — platformaning strategik asosi.",
  },
  {
    code: "PQ-286",
    date: "",
    title: "O‘zbekiston Respublikasi Prezidentining qarori (raqamli texnologiyalar va sun’iy intellektni joriy etish)",
    role: "Biznes jarayonlarida SI yechimlarini qo‘llashni rag‘batlantirish — loyihaning amaliy yo‘nalishi.",
  },
  {
    code: "O‘RQ-547",
    date: "02.07.2019",
    title: "«Shaxsga doir ma’lumotlar to‘g‘risida»gi O‘zbekiston Respublikasi Qonuni",
    role: "Mijoz va kontragent ma’lumotlarini qayta ishlash, mahalliylashtirish va himoya qilish talablari.",
  },
];

export function Methodology() {
  return (
    <div className="mx-auto max-w-[1400px]">
      <PageHeader
        eyebrow="Loyiha haqida · Metodologiya"
        title="Sun’iy intellekt asosida biznes jarayonlarini optimallashtirish"
        description="Kichik va o‘rta biznesning moliyaviy-operatsion jarayonlarini boshqarish platformasi («FinPulse AI») misolida. Magistrlik loyiha ishi — Toshkent davlat iqtisodiyot universiteti (TDIU)."
      />

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Tadqiqot gipotezasi" subtitle="2-shakldagi ekonometrik model orqali tekshiriladi" icon={<FlaskConical className="h-4 w-4" />} />
          <div className="space-y-4 p-5 text-[13.5px] leading-relaxed text-slate-600">
            <div className="rounded-xl border-l-4 border-navy-700 bg-navy-50/60 p-4">
              <p className="mb-1 font-semibold text-navy-900">
                H<sub>1</sub> (asosiy gipoteza)
              </p>
              Kichik va o‘rta biznes subyektlarida sun’iy intellekt texnologiyalarini joriy etish darajasi (ai_indeks) moliyaviy natijaga (ln_foyda) statistik ahamiyatli ijobiy
              ta’sir ko‘rsatadi, kassa uzilishlari soni esa unga salbiy ta’sir qiladi: β<sub>ai</sub> &gt; 0, β<sub>kassa</sub> &lt; 0 (p &lt; 0,05).
            </div>
            <div className="rounded-xl border-l-4 border-slate-300 bg-slate-50 p-4">
              <p className="mb-1 font-semibold text-slate-700">
                H<sub>0</sub> (nol gipoteza)
              </p>
              AI joriy etish darajasi KOB sof foydasiga ta’sir qilmaydi: β<sub>ai</sub> = 0.
            </div>
            <div className="rounded-xl bg-navy-950 p-4 font-mono text-[12.5px] text-navy-100">
              ln_foyda<sub>it</sub> = β<sub>0</sub> + β<sub>1</sub>·ai_indeks<sub>it</sub> + β<sub>2</sub>·ln_invest<sub>it</sub> + β<sub>3</sub>·kassa_uzilish<sub>it</sub> + β<sub>4</sub>·xodimlar_soni<sub>it</sub> + ε<sub>it</sub>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Loyiha pasporti" icon={<BookOpenCheck className="h-4 w-4" />} />
          <dl className="divide-y divide-slate-100 px-5 text-[13px]">
            {[
              ["Mahsulot", "FinPulse AI (B2B SaaS)"],
              ["Maqsadli segment", "O‘zbekiston KOB subyektlari"],
              ["Ob’ekt", "KOBning moliyaviy-operatsion jarayonlari"],
              ["Predmet", "Pul oqimi, aylanma mablag‘, kassa uzilishi xavfi"],
              ["Ma’lumotlar", "Stat.uz, CBU.uz; panel N = 208 (52 × 4)"],
              ["Usullar", "OLS, korrelyatsiya, Prophet, XGBoost, ssenariy tahlili"],
              ["Daromad modeli", "Oylik obuna (tarif) — B2B"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-right font-medium text-navy-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader title="ML-model arxitekturasi" subtitle="Prophet + XGBoost gibrid yondashuvi" icon={<BrainCircuit className="h-4 w-4" />} action={<Badge tone="navy">Python · scikit-learn · prophet · xgboost</Badge>} />
        <div className="grid gap-3 p-5 md:grid-cols-5">
          {PIPELINE.map((p, i) => (
            <div key={p.title} className="relative rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-4">
              <div className="mb-2 inline-flex rounded-lg bg-navy-800 p-2 text-white">{p.icon}</div>
              <p className="text-sm font-semibold text-navy-900">{p.title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">{p.text}</p>
              {i < PIPELINE.length - 1 ? <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 rounded-full bg-white text-navy-400 md:block" /> : null}
            </div>
          ))}
        </div>
        <div className="grid gap-4 border-t border-slate-100 p-5 md:grid-cols-3">
          {[
            { icon: <Target className="h-4 w-4" />, k: "Prognoz sifati", v: "MAPE, RMSE (rolling-origin kross-validatsiya)" },
            { icon: <ShieldCheck className="h-4 w-4" />, k: "Klassifikatsiya sifati", v: "ROC-AUC, Precision/Recall, F1" },
            { icon: <Scale className="h-4 w-4" />, k: "Izohlanuvchanlik", v: "SHAP qiymatlari — har bir tavsiya uchun omillar ulushi" },
          ].map((m) => (
            <div key={m.k} className="flex items-start gap-3">
              <div className="rounded-lg bg-navy-50 p-2 text-navy-600">{m.icon}</div>
              <div>
                <p className="text-sm font-semibold text-navy-900">{m.k}</p>
                <p className="text-[12.5px] text-slate-500">{m.v}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Normativ-huquqiy baza" subtitle="O‘zbekiston Respublikasi qonunchiligi (lex.uz)" icon={<Landmark className="h-4 w-4" />} />
          <div className="space-y-3 p-5">
            {LAWS.map((l) => (
              <div key={l.code} className="flex gap-4 rounded-xl border border-slate-200 p-4">
                <div className="shrink-0">
                  <span className="inline-block rounded-lg bg-navy-900 px-2.5 py-1 font-mono text-xs font-bold text-white">{l.code}</span>
                  {l.date ? <p className="mt-1 text-center text-[11px] text-slate-400">{l.date}</p> : null}
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold text-navy-900">{l.title}</p>
                  <p className="mt-1 text-[12.5px] text-slate-500">{l.role}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Ilmiy yangilik va amaliy ahamiyat" icon={<FileCheck2 className="h-4 w-4" />} />
          <ul className="space-y-3 p-5 text-[13px] leading-relaxed text-slate-600">
            <li>• O‘zbekiston KOB panel ma’lumotlarida AI joriy etish indeksining rentabellikka ta’siri miqdoriy baholandi.</li>
            <li>• Prophet + XGBoost asosidagi kassa uzilishini erta ogohlantirish modeli taklif etildi.</li>
            <li>• What-if simulyatori orqali aylanma mablag‘ni boshqarish ssenariylari real vaqtda baholanadi.</li>
            <li>• Startap uchun 3 yillik moliyaviy reja: zararsizlik nuqtasi, payback, ROI va NPV hisoblandi.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
