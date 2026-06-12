"use client";

import Link from "next/link";
import type { AnalysisRecord } from "@/types/analysis";
import { SeverityBadge } from "./ui";
import { FileIcon, ArrowRightIcon, ShieldIcon } from "./icons";

const STATUS_DOT: Record<AnalysisRecord["status"], string> = {
  Completed: "bg-emerald-400",
  Running: "bg-cyan-400 animate-pulse",
  Failed: "bg-rose-400",
};

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="flex flex-col">
      <span className={`text-lg font-bold ${tone}`}>{value}</span>
      <span className="text-[11px] text-slate-500">{label}</span>
    </div>
  );
}

export default function AnalysisCard({ record }: { record: AnalysisRecord }) {
  const s = record.summary;
  return (
    <Link
      href={`/analyses/${record.id}`}
      className="card card-hover group block p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 ring-1 ring-inset ring-brand-500/30">
            <FileIcon className="h-5 w-5 text-brand-400" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-white">{record.fileName}</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[record.status]}`} />
                {record.status}
              </span>
              <span>{relativeTime(record.uploadedAt)}</span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <ShieldIcon className="h-3.5 w-3.5" />
                {s.riskChains} risk chain{s.riskChains === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        </div>
        {s.topSeverity && <SeverityBadge severity={s.topSeverity} />}
      </div>

      <div className="mt-5 grid grid-cols-4 gap-2 border-t border-white/5 pt-4 sm:grid-cols-5">
        <Stat label="Findings" value={s.total} tone="text-white" />
        <Stat label="Verified" value={s.verified} tone="text-emerald-300" />
        <Stat label="Needs Review" value={s.needsReview} tone="text-violet-300" />
        <Stat label="False Pos." value={s.falsePositive} tone="text-slate-400" />
        <div className="col-span-4 mt-3 flex items-center justify-end sm:col-span-1 sm:mt-0">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-400 transition-colors group-hover:text-brand-300">
            Open
            <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
