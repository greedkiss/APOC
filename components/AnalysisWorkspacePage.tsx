"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { AnalysisRecord } from "@/types/analysis";
import { ensureSeeded, getAnalysis } from "@/lib/mock-analysis-store";
import FindingList from "./FindingList";
import RiskGraph from "./RiskGraph";
import FindingDetailPanel from "./FindingDetailPanel";
import EdgeDetailPanel from "./EdgeDetailPanel";
import EmptyState from "./EmptyState";
import { SeverityBadge } from "./ui";
import {
  ArrowRightIcon,
  DocExportIcon,
  FileIcon,
  RadarIcon,
  SparkIcon,
} from "./icons";

type MobileView = "list" | "graph" | "detail";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function HeaderStat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="flex flex-col">
      <span className={`text-base font-bold leading-none ${tone ?? "text-white"}`}>
        {value}
      </span>
      <span className="mt-1 text-[11px] text-slate-500">{label}</span>
    </div>
  );
}

export default function AnalysisWorkspacePage({ analysisId }: { analysisId: string }) {
  const [mounted, setMounted] = useState(false);
  const [record, setRecord] = useState<AnalysisRecord | null>(null);

  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [view, setView] = useState<MobileView>("graph");

  useEffect(() => {
    ensureSeeded();
    const r = getAnalysis(analysisId);
    setRecord(r);
    if (r) setSelectedFindingId(r.findings.find((f) => f.status !== "False Positive")?.id ?? r.findings[0]?.id ?? null);
    setMounted(true);
  }, [analysisId]);

  const selectFinding = (id: string | null) => {
    setSelectedFindingId(id);
    setSelectedEdgeId(null);
    if (id) setView("detail");
  };
  const selectEdge = (id: string | null) => {
    setSelectedEdgeId(id);
    if (id) {
      setSelectedFindingId(null);
      setView("detail");
    }
  };

  const selectedFinding = useMemo(
    () => record?.findings.find((f) => f.id === selectedFindingId) ?? null,
    [record, selectedFindingId],
  );
  const selectedEdge = useMemo(
    () => record?.graph.edges.find((e) => e.id === selectedEdgeId) ?? null,
    [record, selectedEdgeId],
  );

  /* ---------- loading / not found ---------- */
  if (!mounted) {
    return (
      <main className="container-page py-16">
        <div className="card h-64 animate-pulse bg-white/[0.02]" />
      </main>
    );
  }

  if (!record) {
    return (
      <main className="container-page py-16">
        <EmptyState
          icon={<FileIcon className="h-7 w-7" />}
          title="Analysis not found"
          description={`No analysis exists for id "${analysisId}". It may have been cleared from this browser's demo storage.`}
          actionLabel="Back to Analysis History"
          actionHref="/analyses"
        />
      </main>
    );
  }

  const s = record.summary;

  const detailContent = selectedEdge ? (
    <EdgeDetailPanel
      edge={selectedEdge}
      source={record.findings.find((f) => f.id === selectedEdge.source)}
      target={record.findings.find((f) => f.id === selectedEdge.target)}
      onSelectFinding={selectFinding}
    />
  ) : selectedFinding ? (
    <FindingDetailPanel
      finding={selectedFinding}
      record={record}
      onSelectFinding={selectFinding}
    />
  ) : (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-slate-500">
      <SparkIcon className="h-8 w-8 text-slate-600" />
      <p className="text-sm">
        Select a node or edge in the graph to inspect a finding or a threat chain.
      </p>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* ---------- workspace header ---------- */}
      <header className="shrink-0 border-b border-white/10 bg-ink-950/60 backdrop-blur-sm">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/analyses"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-sm text-slate-300 transition-colors hover:border-white/20 hover:text-white"
            >
              <ArrowRightIcon className="h-4 w-4 rotate-180" />
              <span className="hidden sm:inline">History</span>
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <FileIcon className="h-4 w-4 shrink-0 text-brand-400" />
                <h1 className="truncate text-sm font-semibold text-white">
                  {record.fileName}
                </h1>
                {s.topSeverity && <SeverityBadge severity={s.topSeverity} />}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatDate(record.uploadedAt)} · {record.status}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden items-center gap-5 sm:flex">
              <HeaderStat label="Findings" value={s.total} />
              <HeaderStat label="Verified" value={s.verified} tone="text-emerald-300" />
              <HeaderStat
                label="Risk chains"
                value={s.riskChains}
                tone="text-rose-300"
              />
            </div>
            <button type="button" className="btn-primary !px-4 !py-2">
              <DocExportIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Export Report</span>
            </button>
          </div>
        </div>
      </header>

      {/* ---------- mobile tab bar ---------- */}
      <div className="flex shrink-0 border-b border-white/10 lg:hidden">
        {([
          { key: "list", label: "Findings", icon: <FileIcon className="h-4 w-4" /> },
          { key: "graph", label: "Risk Graph", icon: <RadarIcon className="h-4 w-4" /> },
          { key: "detail", label: "Details", icon: <SparkIcon className="h-4 w-4" /> },
        ] as const).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setView(t.key)}
            className={`flex flex-1 items-center justify-center gap-1.5 py-2.5 text-sm font-medium transition-colors ${
              view === t.key
                ? "border-b-2 border-brand-500 text-white"
                : "text-slate-400"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* ---------- 3-column body ---------- */}
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[330px_1fr_380px]">
        {/* left: findings */}
        <section
          className={`min-h-0 flex-1 border-white/10 lg:flex-none lg:border-r ${
            view === "list" ? "flex" : "hidden"
          } lg:flex`}
        >
          <div className="w-full">
            <FindingList
              findings={record.findings}
              selectedFindingId={selectedFindingId}
              onSelect={selectFinding}
            />
          </div>
        </section>

        {/* center: graph */}
        <section
          className={`min-h-0 flex-1 lg:flex-none ${
            view === "graph" ? "block" : "hidden"
          } lg:block`}
        >
          <RiskGraph
            graph={record.graph}
            findings={record.findings}
            selectedFindingId={selectedFindingId}
            selectedEdgeId={selectedEdgeId}
            onSelectFinding={selectFinding}
            onSelectEdge={selectEdge}
          />
        </section>

        {/* right: detail */}
        <section
          className={`min-h-0 flex-1 border-white/10 lg:flex-none lg:border-l ${
            view === "detail" ? "flex" : "hidden"
          } lg:flex`}
        >
          <div className="w-full">{detailContent}</div>
        </section>
      </div>
    </div>
  );
}
