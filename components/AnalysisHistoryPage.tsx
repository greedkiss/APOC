"use client";

import { useEffect, useMemo, useState } from "react";
import type { AnalysisRecord, CloudProvider, Severity } from "@/types/analysis";
import {
  ensureSeeded,
  getAllAnalyses,
  resetDemoData,
  subscribeAnalyses,
} from "@/lib/mock-analysis-store";
import AnalysisCard from "./AnalysisCard";
import SummaryMetricCard from "./SummaryMetricCard";
import EmptyState from "./EmptyState";
import { FileIcon, UploadIcon, RepeatIcon } from "./icons";

type ProviderFilter = "All" | CloudProvider;
type StatusFilter = "All" | AnalysisRecord["status"];
type SeverityFilter = "All" | Severity;
type DateFilter = "all" | "24h" | "7d" | "30d";

const DATE_WINDOWS: Record<DateFilter, number> = {
  all: Infinity,
  "24h": 1000 * 60 * 60 * 24,
  "7d": 1000 * 60 * 60 * 24 * 7,
  "30d": 1000 * 60 * 60 * 24 * 30,
};

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 outline-none transition-colors hover:border-white/20 focus:border-brand-500/60"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-ink-850">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function AnalysisHistoryPage() {
  const [mounted, setMounted] = useState(false);
  const [records, setRecords] = useState<AnalysisRecord[]>([]);

  const [query, setQuery] = useState("");
  const [provider, setProvider] = useState<ProviderFilter>("All");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [severity, setSeverity] = useState<SeverityFilter>("All");
  const [dateRange, setDateRange] = useState<DateFilter>("all");

  useEffect(() => {
    ensureSeeded();
    const refresh = () => setRecords(getAllAnalyses());
    refresh();
    setMounted(true);
    return subscribeAnalyses(refresh);
  }, []);

  const totals = useMemo(() => {
    return records.reduce(
      (acc, r) => {
        acc.verified += r.summary.verified;
        acc.designRisk += r.summary.designRisk;
        acc.needsReview += r.summary.needsReview;
        acc.falsePositive += r.summary.falsePositive;
        return acc;
      },
      { verified: 0, designRisk: 0, needsReview: 0, falsePositive: 0 },
    );
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    return records.filter((r) => {
      if (status !== "All" && r.status !== status) return false;
      if (now - new Date(r.uploadedAt).getTime() > DATE_WINDOWS[dateRange])
        return false;
      if (
        provider !== "All" &&
        !r.findings.some((f) => f.provider === provider)
      )
        return false;
      if (
        severity !== "All" &&
        !r.findings.some(
          (f) => f.severity === severity && f.status !== "False Positive",
        )
      )
        return false;
      if (q) {
        const hay = [
          r.fileName,
          ...r.findings.map((f) => `${f.title} ${f.service} ${f.provider}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, query, provider, status, severity, dateRange]);

  const handleReset = () => {
    resetDemoData();
    setRecords(getAllAnalyses());
  };

  return (
    <main className="container-page py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Analysis History
          </h1>
          <p className="mt-2 max-w-2xl text-slate-400">
            Track uploaded API risk reports and review previous verification
            results.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="btn-ghost self-start !py-2 text-xs sm:self-auto"
        >
          <RepeatIcon className="h-4 w-4" />
          Reset Demo Data
        </button>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <SummaryMetricCard
          label="Total Analyses"
          value={mounted ? records.length : "—"}
          tone="neutral"
        />
        <SummaryMetricCard
          label="Verified Findings"
          value={mounted ? totals.verified : "—"}
          tone="emerald"
        />
        <SummaryMetricCard
          label="Design Risks"
          value={mounted ? totals.designRisk : "—"}
          tone="violet"
        />
        <SummaryMetricCard
          label="Needs Review"
          value={mounted ? totals.needsReview : "—"}
          tone="amber"
        />
        <SummaryMetricCard
          label="False Positives"
          value={mounted ? totals.falsePositive : "—"}
          tone="slate"
        />
      </div>

      {/* Filter bar */}
      <div className="mt-8 card p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <label className="flex flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Search
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="File name, service, or risk title…"
              className="rounded-lg border border-white/10 bg-ink-850 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-600 outline-none transition-colors hover:border-white/20 focus:border-brand-500/60"
            />
          </label>
          <Select
            label="Provider"
            value={provider}
            onChange={setProvider}
            options={[
              { value: "All", label: "All Providers" },
              { value: "GCP", label: "GCP" },
              { value: "AWS", label: "AWS" },
              { value: "Azure", label: "Azure" },
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "All", label: "All Status" },
              { value: "Completed", label: "Completed" },
              { value: "Running", label: "Running" },
              { value: "Failed", label: "Failed" },
            ]}
          />
          <Select
            label="Severity"
            value={severity}
            onChange={setSeverity}
            options={[
              { value: "All", label: "All Severity" },
              { value: "Critical", label: "Critical" },
              { value: "High", label: "High" },
              { value: "Medium", label: "Medium" },
              { value: "Low", label: "Low" },
            ]}
          />
          <Select
            label="Date Range"
            value={dateRange}
            onChange={setDateRange}
            options={[
              { value: "all", label: "All Time" },
              { value: "24h", label: "Last 24h" },
              { value: "7d", label: "Last 7 days" },
              { value: "30d", label: "Last 30 days" },
            ]}
          />
        </div>
      </div>

      {/* List */}
      <div className="mt-6">
        {!mounted ? (
          <div className="grid gap-4">
            {[0, 1].map((i) => (
              <div key={i} className="card h-28 animate-pulse bg-white/[0.02]" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <EmptyState
            icon={<FileIcon className="h-7 w-7" />}
            title="No analyses yet"
            description="Upload a JSON report to generate your first verification workspace."
            actionLabel="Upload JSON"
            actionHref="/#demo"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FileIcon className="h-7 w-7" />}
            title="No matching analyses"
            description="No records match your current search and filters. Try clearing them."
            actionLabel="Clear filters"
            onAction={() => {
              setQuery("");
              setProvider("All");
              setStatus("All");
              setSeverity("All");
              setDateRange("all");
            }}
          />
        ) : (
          <div className="grid gap-4">
            {filtered.map((r) => (
              <AnalysisCard key={r.id} record={r} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
