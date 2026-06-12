import { RADAR_POINTS } from "@/lib/mock";

const STATE_STYLE: Record<string, string> = {
  Analyzing: "bg-cyan-500/15 text-cyan-300 ring-cyan-400/30",
  Verified: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
  "Needs Review": "bg-violet-500/15 text-violet-300 ring-violet-400/30",
};

const DOT_STYLE: Record<string, string> = {
  Analyzing: "bg-cyan-400",
  Verified: "bg-emerald-400",
  "Needs Review": "bg-violet-400",
};

/** Convert polar (angle°, radius 0..1) to a top/left % within the radar box. */
function polarToPercent(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  const r = radius * 50; // 0..50% from center
  return {
    left: 50 + r * Math.cos(rad),
    top: 50 - r * Math.sin(rad),
  };
}

export default function RiskRadar() {
  return (
    <div className="relative animate-fade-up [animation-delay:120ms]">
      {/* Glow */}
      <div className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-brand-600/30 via-violet-600/15 to-cyan-500/20 blur-3xl" />

      <div className="card overflow-hidden p-5 shadow-card sm:p-6">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping-slow rounded-full bg-emerald-400/70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <span className="text-sm font-semibold text-white">AI Risk Radar</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">scanning · live</span>
        </div>

        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          {/* Radar dial */}
          <div className="relative mx-auto aspect-square w-full max-w-[280px]">
            {/* concentric rings */}
            <div className="absolute inset-0 rounded-full border border-emerald-400/15" />
            <div className="absolute inset-[14%] rounded-full border border-emerald-400/15" />
            <div className="absolute inset-[30%] rounded-full border border-emerald-400/15" />
            <div className="absolute inset-[46%] rounded-full border border-emerald-400/15" />
            {/* crosshair */}
            <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-emerald-400/10" />
            <div className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-emerald-400/10" />

            {/* rotating sweep */}
            <div className="radar-sweep absolute inset-0 animate-radar-sweep rounded-full" />

            {/* blips */}
            {RADAR_POINTS.map((p) => {
              const pos = polarToPercent(p.angle, p.radius);
              return (
                <div
                  key={p.label}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                >
                  <span className="relative flex h-3 w-3">
                    <span
                      className={`absolute inline-flex h-full w-full animate-ping-slow rounded-full ${DOT_STYLE[p.state]} opacity-60`}
                    />
                    <span
                      className={`relative inline-flex h-3 w-3 rounded-full ${DOT_STYLE[p.state]} ring-2 ring-ink-900`}
                    />
                  </span>
                </div>
              );
            })}

            {/* center */}
            <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-300 shadow-[0_0_12px_2px_rgba(52,211,153,0.6)]" />
          </div>

          {/* Legend list */}
          <ul className="flex flex-col gap-2.5 sm:w-44">
            {RADAR_POINTS.map((p) => (
              <li
                key={p.label}
                className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2"
              >
                <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLE[p.state]}`} />
                  {p.label}
                </span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${STATE_STYLE[p.state]}`}
                >
                  {p.state}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* footer ticker */}
        <div className="mt-5 flex items-center justify-between border-t border-white/5 pt-4">
          <span className="font-mono text-[11px] text-slate-400">
            4 surfaces · 2 analyzing
          </span>
          <span className="font-mono text-[11px] text-emerald-300">
            +1 verified path
          </span>
        </div>
      </div>
    </div>
  );
}
