"use client";

import { useMemo } from "react";
import type { AnalysisRecord, Finding } from "@/types/analysis";
import { SeverityBadge, StatusBadge, ConfidenceMeter, ProviderTag } from "./ui";
import {
  ShieldIcon,
  KeyIcon,
  FlaskIcon,
  DiffIcon,
  CheckIcon,
  DocExportIcon,
  ArrowRightIcon,
} from "./icons";

function Block({
  icon,
  label,
  children,
}: {
  icon?: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        {icon && <span className="text-brand-400">{icon}</span>}
        {label}
      </div>
      <div className="text-sm leading-relaxed text-slate-200">{children}</div>
    </div>
  );
}

export default function FindingDetailPanel({
  finding,
  record,
  onSelectFinding,
}: {
  finding: Finding;
  record: AnalysisRecord;
  onSelectFinding: (id: string) => void;
}) {
  const relatedFindings = useMemo(() => {
    const ids = new Set<string>();
    for (const e of record.graph.edges) {
      if (e.source === finding.id) ids.add(e.target);
      if (e.target === finding.id) ids.add(e.source);
    }
    return record.findings.filter((f) => ids.has(f.id));
  }, [record, finding.id]);

  const chains = useMemo(
    () => record.riskChains.filter((c) => finding.participatesInChains.includes(c.id)),
    [record, finding.participatesInChains],
  );

  return (
    <div className="flex h-full flex-col">
      {/* sticky header */}
      <div className="border-b border-white/10 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={finding.severity} />
          <StatusBadge status={finding.status} />
          <ProviderTag provider={finding.provider} />
        </div>
        <h3 className="mt-3 text-base font-semibold leading-snug text-white">
          {finding.title}
        </h3>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-xs text-slate-400">Confidence</span>
          <ConfidenceMeter value={finding.confidence} />
        </div>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <Block icon={<ShieldIcon className="h-4 w-4" />} label="Affected API">
          <code className="block break-all rounded-md bg-black/30 px-2 py-1.5 font-mono text-xs text-cyan-200 ring-1 ring-inset ring-white/10">
            {finding.method} {finding.path}
          </code>
          <span className="mt-1.5 block text-xs text-slate-400">
            {finding.service}
          </span>
        </Block>

        <Block icon={<KeyIcon className="h-4 w-4" />} label="Required Permission">
          <ul className="flex flex-col gap-1">
            {finding.requiredPermissions.map((p) => (
              <li key={p} className="font-mono text-xs text-emerald-200">
                {p}
              </li>
            ))}
          </ul>
        </Block>

        <Block icon={<DiffIcon className="h-4 w-4" />} label="Sensitive Mutations">
          {finding.sensitiveMutations.length ? (
            <ul className="flex flex-col gap-1">
              {finding.sensitiveMutations.map((m) => (
                <li key={m} className="flex items-start gap-2 font-mono text-xs text-slate-300">
                  <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-rose-400" />
                  {m}
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-slate-500">None — non-mutating call.</span>
          )}
        </Block>

        <Block icon={<FlaskIcon className="h-4 w-4" />} label="Verification Plan">
          <ol className="flex flex-col gap-1.5">
            {finding.verificationPlan.map((step, i) => (
              <li key={step} className="flex items-start gap-2.5 text-xs text-slate-300">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500/15 font-mono text-[10px] font-semibold text-brand-400 ring-1 ring-inset ring-brand-500/30">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
        </Block>

        <Block icon={<CheckIcon className="h-4 w-4" />} label="Evidence Summary">
          <p className="rounded-lg border border-emerald-500/15 bg-emerald-500/[0.05] p-3 text-xs leading-relaxed text-emerald-100/90">
            {finding.evidenceSummary}
          </p>
        </Block>

        <Block icon={<ShieldIcon className="h-4 w-4" />} label="Recommended Remediation">
          <p className="text-xs leading-relaxed text-slate-300">
            {finding.remediation}
          </p>
        </Block>

        {chains.length > 0 && (
          <Block label="Part of Risk Chains">
            <ul className="flex flex-col gap-2">
              {chains.map((c) => (
                <li
                  key={c.id}
                  className="rounded-lg border border-rose-500/20 bg-rose-500/[0.06] p-2.5"
                >
                  <p className="text-xs font-semibold text-rose-200">{c.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                    {c.impact}
                  </p>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {relatedFindings.length > 0 && (
          <Block label="Related Findings">
            <ul className="flex flex-col gap-1.5">
              {relatedFindings.map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => onSelectFinding(f.id)}
                    className="group flex w-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-left transition-colors hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-medium text-slate-200">
                        {f.title}
                      </span>
                      <span className="text-[10px] text-slate-500">{f.service}</span>
                    </span>
                    <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-400" />
                  </button>
                </li>
              ))}
            </ul>
          </Block>
        )}
      </div>

      <div className="border-t border-white/10 p-4">
        <button type="button" className="btn-ghost w-full !py-2.5">
          <DocExportIcon className="h-4 w-4" />
          Export Evidence
        </button>
      </div>
    </div>
  );
}
