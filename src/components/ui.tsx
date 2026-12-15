import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200/80 bg-white shadow-card ${className}`}>{children}</div>;
}

export function CardHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div className="flex items-start gap-3">
        {icon ? <div className="mt-0.5 rounded-lg bg-navy-50 p-2 text-navy-600">{icon}</div> : null}
        <div>
          <h3 className="text-[15px] font-semibold text-navy-900">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, tone = "navy" }: { children: ReactNode; tone?: "navy" | "green" | "red" | "amber" | "slate" }) {
  const tones = {
    navy: "bg-navy-50 text-navy-700 ring-navy-200",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    red: "bg-rose-50 text-rose-700 ring-rose-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
  } as const;
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${tones[tone]}`}>{children}</span>;
}

export function PageHeader({ eyebrow, title, description, children }: { eyebrow: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-950 md:text-[28px]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-3xl text-sm text-slate-500">{description}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function ChartSkeleton({ height = 300 }: { height?: number }) {
  return <div className="animate-pulse rounded-xl bg-slate-100" style={{ height }} />;
}
