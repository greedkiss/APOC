import type { RiskStatus, Severity } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

const SEVERITY_STYLES: Record<Severity, string> = {
  Critical: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  High: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  Medium: "bg-amber-400/15 text-amber-200 ring-amber-400/30",
  Low: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
};

const STATUS_STYLES: Record<RiskStatus, string> = {
  Verified: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  "Needs Review": "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  "Design Risk": "bg-cyan-500/15 text-cyan-300 ring-cyan-500/30",
  "False Positive": "bg-slate-500/15 text-slate-400 ring-slate-500/30",
};

const DOT: Record<Severity, string> = {
  Critical: "bg-rose-400",
  High: "bg-orange-400",
  Medium: "bg-amber-300",
  Low: "bg-sky-400",
};

export function SeverityBadge({ severity }: { severity: Severity }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${SEVERITY_STYLES[severity]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[severity]}`} />
      {severity}
    </span>
  );
}

export function StatusBadge({ status }: { status: RiskStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function ConfidenceMeter({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 65 ? "from-emerald-400 to-cyan-400" : pct >= 40 ? "from-amber-300 to-orange-400" : "from-slate-400 to-slate-500";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="font-mono text-xs text-slate-400">{pct}%</span>
    </div>
  );
}

export function ProviderTag({ provider }: { provider: string }) {
  return (
    <span className="inline-flex items-center rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300 ring-1 ring-inset ring-white/10">
      {provider}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Section heading                                                     */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      className={
        align === "center"
          ? "mx-auto max-w-2xl text-center"
          : "max-w-2xl text-left"
      }
    >
      {eyebrow && <span className="eyebrow mb-4">{eyebrow}</span>}
      <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-relaxed text-slate-400">{subtitle}</p>
      )}
    </div>
  );
}
