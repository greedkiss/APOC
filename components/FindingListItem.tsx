"use client";

import type { Finding } from "@/types/analysis";
import { SeverityBadge, StatusBadge, ConfidenceMeter, ProviderTag } from "./ui";

export default function FindingListItem({
  finding,
  active,
  onClick,
}: {
  finding: Finding;
  active: boolean;
  onClick: () => void;
}) {
  const inChain = finding.participatesInChains.length > 0;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full rounded-xl border p-3.5 text-left transition-all duration-200 ${
        active
          ? "border-brand-500/50 bg-brand-500/[0.08] shadow-glow"
          : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold leading-snug text-white">
          {finding.title}
        </h4>
        <SeverityBadge severity={finding.severity} />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <ProviderTag provider={finding.provider} />
        <span className="text-xs text-slate-400">{finding.service}</span>
        <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-cyan-200/80 ring-1 ring-inset ring-white/10">
          {finding.method}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <StatusBadge status={finding.status} />
          {inChain && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300 ring-1 ring-inset ring-rose-500/30">
              ⛓ chain
            </span>
          )}
        </div>
        <ConfidenceMeter value={finding.confidence} />
      </div>
    </button>
  );
}
