"use client";

import type { AnalysisRecord } from "@/types/analysis";
import {
  MOCK_CHAINS,
  MOCK_FINDINGS,
  MOCK_GRAPH,
  computeSummary,
} from "./mock-data";

const STORAGE_KEY = "apoc.analyses.v1";

/* ------------------------------------------------------------------ */
/* Low-level persistence                                               */
/* ------------------------------------------------------------------ */

function isBrowser() {
  return typeof window !== "undefined" && !!window.localStorage;
}

function readAll(): AnalysisRecord[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

function writeAll(records: AnalysisRecord[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    // notify listeners in the same tab (storage event only fires cross-tab)
    window.dispatchEvent(new Event("apoc:analyses-changed"));
  } catch {
    /* quota / serialization issues are non-fatal in this demo */
  }
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function makeId(prefix = "an"): string {
  if (isBrowser() && typeof window.crypto?.randomUUID === "function") {
    return `${prefix}-${window.crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ------------------------------------------------------------------ */
/* Record construction                                                 */
/* ------------------------------------------------------------------ */

/**
 * Build a complete AnalysisRecord. There is no real backend, so every record
 * is hydrated from the curated mock findings/graph/chains — only the file
 * metadata and timestamp vary per upload.
 */
export function buildAnalysisRecord(input: {
  id?: string;
  fileName: string;
  fileSize: number;
  uploadedAt?: string;
}): AnalysisRecord {
  const findings = clone(MOCK_FINDINGS);
  const graph = clone(MOCK_GRAPH);
  const riskChains = clone(MOCK_CHAINS);
  return {
    id: input.id ?? makeId(),
    fileName: input.fileName,
    fileSize: input.fileSize,
    uploadedAt: input.uploadedAt ?? new Date().toISOString(),
    status: "Completed",
    summary: computeSummary(findings, riskChains),
    findings,
    graph,
    riskChains,
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

export function getAllAnalyses(): AnalysisRecord[] {
  return readAll().sort(
    (a, b) =>
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
  );
}

export function getAnalysis(id: string): AnalysisRecord | null {
  return readAll().find((r) => r.id === id) ?? null;
}

export function createAnalysis(input: {
  fileName: string;
  fileSize: number;
}): AnalysisRecord {
  const record = buildAnalysisRecord(input);
  const all = readAll();
  all.push(record);
  writeAll(all);
  return record;
}

export function deleteAnalysis(id: string) {
  writeAll(readAll().filter((r) => r.id !== id));
}

/** Seed a single demo analysis if the store is empty. Returns true if seeded. */
export function ensureSeeded(): boolean {
  if (!isBrowser()) return false;
  const all = readAll();
  if (all.length > 0) return false;
  const seed = buildAnalysisRecord({
    id: "demo-seed-001",
    fileName: "gcp_cloudsql_iam_findings.json",
    fileSize: 24_576,
    // ~2 days ago so it reads as an existing record
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
  });
  writeAll([seed]);
  return true;
}

/** Wipe all demo data and reseed a single canonical demo analysis. */
export function resetDemoData(): AnalysisRecord {
  const seed = buildAnalysisRecord({
    id: "demo-seed-001",
    fileName: "gcp_cloudsql_iam_findings.json",
    fileSize: 24_576,
    uploadedAt: new Date(Date.now() - 1000 * 60 * 60 * 47).toISOString(),
  });
  writeAll([seed]);
  return seed;
}

/** Subscribe to in-tab + cross-tab changes. Returns an unsubscribe fn. */
export function subscribeAnalyses(listener: () => void): () => void {
  if (!isBrowser()) return () => {};
  const onCustom = () => listener();
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("apoc:analyses-changed", onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("apoc:analyses-changed", onCustom);
    window.removeEventListener("storage", onStorage);
  };
}
