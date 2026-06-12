"use client";

import type { Finding, MitigationPriority, RiskGraphEdge } from "@/types/analysis";
import { EDGE_TYPE_META } from "@/lib/mock-data";
import { ConfidenceMeter } from "./ui";
import { ArrowRightIcon, FlaskIcon, ShieldIcon } from "./icons";

const PRIORITY_STYLE: Record<MitigationPriority, string> = {
  Urgent: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  High: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  Medium: "bg-amber-400/15 text-amber-200 ring-amber-400/30",
  Low: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
};

function FindingChip({
  finding,
  role,
  onClick,
}: {
  finding?: Finding;
  role: string;
  onClick: () => void;
}) {
  if (!finding) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full rounded-lg border border-white/10 bg-white/[0.02] p-3 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]"
    >
      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {role}
      </span>
      <span className="mt-0.5 flex items-center justify-between gap-2">
        <span className="min-w-0 truncate text-sm font-medium text-white">
          {finding.title}
        </span>
        <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-400" />
      </span>
      <span className="mt-0.5 block text-[11px] text-slate-500">
        {finding.service}
      </span>
    </button>
  );
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="text-sm leading-relaxed text-slate-200">{children}</div>
    </div>
  );
}

export default function EdgeDetailPanel({
  edge,
  source,
  target,
  onSelectFinding,
}: {
  edge: RiskGraphEdge;
  source?: Finding;
  target?: Finding;
  onSelectFinding: (id: string) => void;
}) {
  const meta = EDGE_TYPE_META[edge.edgeType];
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 p-4">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: meta.color }}
          />
          <span className="text-sm font-semibold text-white">{meta.label}</span>
          <span
            className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${PRIORITY_STYLE[edge.mitigationPriority]}`}
          >
            {edge.mitigationPriority} priority
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">{meta.blurb}</p>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-xs text-slate-400">Edge confidence</span>
          <ConfidenceMeter value={edge.confidence} />
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {/* source -> target */}
        <div className="space-y-2">
          <FindingChip
            finding={source}
            role="Source finding"
            onClick={() => source && onSelectFinding(source.id)}
          />
          <div className="flex items-center justify-center">
            <ArrowRightIcon className="h-4 w-4 rotate-90 text-brand-400" />
          </div>
          <FindingChip
            finding={target}
            role="Target finding"
            onClick={() => target && onSelectFinding(target.id)}
          />
        </div>

        <Block label="Why They Are Connected">
          <p className="text-xs leading-relaxed text-slate-300">{edge.explanation}</p>
        </Block>

        <Block label="Combined Threat Scenario">
          <p className="rounded-lg border border-rose-500/20 bg-rose-500/[0.06] p-3 text-xs leading-relaxed text-rose-100/90">
            {edge.combinedThreat}
          </p>
        </Block>

        <Block label="Required Preconditions">
          <ul className="flex flex-col gap-1.5">
            {edge.preconditions.map((p) => (
              <li
                key={p}
                className="flex items-start gap-2 text-xs leading-relaxed text-slate-300"
              >
                <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                {p}
              </li>
            ))}
          </ul>
        </Block>

        <Block label="Suggested Next Validation">
          <p className="flex items-start gap-2 rounded-lg border border-cyan-500/15 bg-cyan-500/[0.05] p-3 text-xs leading-relaxed text-cyan-100/90">
            <FlaskIcon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            {edge.suggestedValidation}
          </p>
        </Block>
      </div>
    </div>
  );
}
