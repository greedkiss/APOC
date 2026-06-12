"use client";

import { useMemo, useState } from "react";
import type { Finding, FindingListFilter } from "@/types/analysis";
import FindingListItem from "./FindingListItem";

const FILTERS: { value: FindingListFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "verified", label: "Verified" },
  { value: "in_chain", label: "In Chain" },
  { value: "critical_high", label: "Critical / High" },
  { value: "needs_review", label: "Needs Review" },
];

function matches(finding: Finding, filter: FindingListFilter): boolean {
  switch (filter) {
    case "verified":
      return finding.status === "Verified";
    case "in_chain":
      return finding.participatesInChains.length > 0;
    case "critical_high":
      return finding.severity === "Critical" || finding.severity === "High";
    case "needs_review":
      return finding.status === "Needs Review";
    default:
      return true;
  }
}

export default function FindingList({
  findings,
  selectedFindingId,
  onSelect,
}: {
  findings: Finding[];
  selectedFindingId: string | null;
  onSelect: (id: string) => void;
}) {
  const [filter, setFilter] = useState<FindingListFilter>("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return findings.filter((f) => {
      if (!matches(f, filter)) return false;
      if (q) {
        return `${f.title} ${f.service} ${f.provider}`.toLowerCase().includes(q);
      }
      return true;
    });
  }, [findings, filter, query]);

  return (
    <div className="flex h-full flex-col">
      {/* header */}
      <div className="border-b border-white/10 p-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">Findings</h3>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-slate-400">
            {visible.length}/{findings.length}
          </span>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search findings…"
          className="mt-2.5 w-full rounded-lg border border-white/10 bg-ink-850 px-3 py-1.5 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-brand-500/60"
        />
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                filter === f.value
                  ? "bg-brand-500/30 text-white ring-1 ring-inset ring-brand-500/40"
                  : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* list */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {visible.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm text-slate-500">
            No findings match this filter.
          </p>
        ) : (
          visible.map((f) => (
            <FindingListItem
              key={f.id}
              finding={f}
              active={f.id === selectedFindingId}
              onClick={() => onSelect(f.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
