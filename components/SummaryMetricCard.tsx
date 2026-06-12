type Tone = "neutral" | "emerald" | "violet" | "amber" | "slate" | "rose";

const TONE_STYLES: Record<Tone, { value: string; glow: string }> = {
  neutral: { value: "text-white", glow: "from-brand-500/25" },
  emerald: { value: "text-emerald-300", glow: "from-emerald-500/25" },
  violet: { value: "text-violet-300", glow: "from-violet-500/25" },
  amber: { value: "text-amber-200", glow: "from-amber-400/25" },
  slate: { value: "text-slate-300", glow: "from-slate-400/20" },
  rose: { value: "text-rose-300", glow: "from-rose-500/25" },
};

export default function SummaryMetricCard({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: number | string;
  hint?: string;
  tone?: Tone;
  icon?: React.ReactNode;
}) {
  const t = TONE_STYLES[tone];
  return (
    <div className="card card-hover relative overflow-hidden p-5">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${t.glow} to-transparent opacity-70 blur-2xl`}
      />
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {label}
        </p>
        {icon && <span className="text-slate-500">{icon}</span>}
      </div>
      <div className={`mt-2 text-3xl font-bold tracking-tight ${t.value}`}>
        {value}
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
