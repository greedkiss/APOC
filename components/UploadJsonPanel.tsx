"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ANALYSIS_STAGES, parseFindingsFile } from "@/lib/mock";
import { createAnalysis } from "@/lib/mock-analysis-store";
import type { ParsedUpload } from "@/lib/types";
import { SectionHeading } from "./ui";
import {
  UploadIcon,
  FileIcon,
  PlayIcon,
  CheckIcon,
  SpinnerIcon,
  CloseIcon,
  SparkIcon,
} from "./icons";

type Phase = "idle" | "parsed" | "analyzing" | "created";

const SAMPLE = JSON.stringify(
  [
    {
      title: "Cloud SQL instance patch can weaken network security",
      provider: "GCP",
      service: "Cloud SQL Admin API",
      method: "PATCH",
      severity: "Critical",
    },
    {
      title: "IAM custom role update allows permission expansion",
      provider: "GCP",
      service: "Cloud IAM API",
      method: "PATCH",
      severity: "High",
    },
  ],
  null,
  2,
);

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadJsonPanel() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsed, setParsed] = useState<ParsedUpload | null>(null);
  const [stageIndex, setStageIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const handleFile = useCallback((file: File) => {
    setError(null);
    if (
      !file.name.toLowerCase().endsWith(".json") &&
      file.type !== "application/json"
    ) {
      setError(`"${file.name}" is not a JSON file. Please upload a .json risk report.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? "");
        setParsed(parseFindingsFile(file.name, file.size, text));
        setPhase("parsed");
      } catch {
        setError(
          `Could not parse "${file.name}". The file is not valid JSON — check for a trailing comma or missing bracket.`,
        );
        setParsed(null);
        setPhase("idle");
      }
    };
    reader.onerror = () => setError("Failed to read the file. Please try again.");
    reader.readAsText(file);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const loadSample = () => {
    setError(null);
    setParsed(
      parseFindingsFile(
        "sample_risk_report.json",
        new Blob([SAMPLE]).size,
        SAMPLE,
      ),
    );
    setPhase("parsed");
  };

  const startVerification = () => {
    if (!parsed) return;
    clearTimers();
    setPhase("analyzing");
    setStageIndex(0);
    const stepMs = 460;
    ANALYSIS_STAGES.forEach((_, i) => {
      timers.current.push(setTimeout(() => setStageIndex(i), i * stepMs));
    });
    timers.current.push(
      setTimeout(() => {
        const record = createAnalysis({
          fileName: parsed.fileName,
          fileSize: parsed.fileSize,
        });
        setPhase("created");
        timers.current.push(
          setTimeout(() => router.push(`/analyses/${record.id}`), 850),
        );
      }, ANALYSIS_STAGES.length * stepMs + 300),
    );
  };

  const reset = () => {
    clearTimers();
    setPhase("idle");
    setParsed(null);
    setError(null);
    setStageIndex(0);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <section id="demo" className="container-page scroll-mt-20 py-20 sm:py-28">
      <SectionHeading
        eyebrow="Live Demo"
        title="Upload a Risk JSON to Open a Verification Workspace"
        subtitle="Drop an API risk report. We parse it in your browser, run a mock AI verification, and create a dedicated analysis workspace — no data leaves the page."
      />

      <div className="mx-auto mt-12 max-w-2xl">
        {/* ---------- IDLE ---------- */}
        {phase === "idle" && (
          <div className="animate-fade-up">
            <div
              role="button"
              tabIndex={0}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) =>
                (e.key === "Enter" || e.key === " ") && inputRef.current?.click()
              }
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-16 text-center transition-all duration-200 ${
                dragging
                  ? "border-brand-400 bg-brand-500/10"
                  : "border-white/15 bg-white/[0.02] hover:border-brand-500/50 hover:bg-white/[0.04]"
              }`}
            >
              <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 ring-1 ring-inset ring-white/10 transition-transform group-hover:scale-105">
                <UploadIcon className="h-7 w-7 text-brand-400" />
              </span>
              <p className="mt-5 text-base font-semibold text-white">
                {dragging ? "Drop to upload" : "Click to upload or drag & drop"}
              </p>
              <p className="mt-1.5 text-sm text-slate-400">
                JSON risk report up to 10 MB · array of findings or a wrapped report
              </p>
              <input
                ref={inputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
            </div>

            <div className="mt-4 flex items-center justify-center gap-3 text-sm text-slate-400">
              <span>No file handy?</span>
              <button
                type="button"
                onClick={loadSample}
                className="inline-flex items-center gap-1.5 font-semibold text-brand-400 hover:text-brand-300"
              >
                <SparkIcon className="h-4 w-4" />
                Load a sample report
              </button>
            </div>

            {error && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
                <CloseIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        )}

        {/* ---------- PARSED ---------- */}
        {phase === "parsed" && parsed && (
          <div className="card animate-fade-up p-6 shadow-card">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 ring-1 ring-inset ring-brand-500/30">
                <FileIcon className="h-6 w-6 text-brand-400" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-semibold text-white">
                    {parsed.fileName}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-500/30">
                    <CheckIcon className="h-3 w-3" />
                    Parsed
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {formatBytes(parsed.fileSize)} ·{" "}
                  <span className="font-semibold text-slate-300">
                    {parsed.findingCount}
                  </span>{" "}
                  finding{parsed.findingCount === 1 ? "" : "s"} detected
                </p>
                {parsed.sampleTitles.length > 0 && (
                  <ul className="mt-3 flex flex-col gap-1">
                    {parsed.sampleTitles.map((t) => (
                      <li
                        key={t}
                        className="flex items-center gap-2 text-xs text-slate-400"
                      >
                        <span className="h-1 w-1 rounded-full bg-brand-400" />
                        <span className="truncate">{t}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <button
                type="button"
                onClick={reset}
                aria-label="Remove file"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                Ready to generate a verification plan and risk graph.
              </p>
              <button
                type="button"
                onClick={startVerification}
                className="btn-primary"
              >
                <PlayIcon className="h-4 w-4" />
                Start AI Verification
              </button>
            </div>
          </div>
        )}

        {/* ---------- ANALYZING ---------- */}
        {phase === "analyzing" && (
          <div className="card animate-fade-up p-8 shadow-card">
            <div className="flex items-center gap-3">
              <SpinnerIcon className="h-5 w-5 animate-spin text-brand-400" />
              <p className="text-base font-semibold text-white">
                {ANALYSIS_STAGES[stageIndex]}
              </p>
            </div>
            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-400 transition-all duration-500"
                style={{
                  width: `${((stageIndex + 1) / ANALYSIS_STAGES.length) * 100}%`,
                }}
              />
            </div>
            <ul className="mt-6 flex flex-col gap-2.5">
              {ANALYSIS_STAGES.map((stage, i) => {
                const done = i < stageIndex;
                const active = i === stageIndex;
                return (
                  <li
                    key={stage}
                    className={`flex items-center gap-3 text-sm transition-colors ${
                      done ? "text-slate-500" : active ? "text-white" : "text-slate-600"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        done
                          ? "bg-emerald-500/20 text-emerald-300"
                          : active
                            ? "bg-brand-500/20 text-brand-300"
                            : "bg-white/5 text-slate-600"
                      }`}
                    >
                      {done ? (
                        <CheckIcon className="h-3 w-3" />
                      ) : active ? (
                        <SpinnerIcon className="h-3 w-3 animate-spin" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      )}
                    </span>
                    {stage}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* ---------- CREATED ---------- */}
        {phase === "created" && (
          <div className="card animate-fade-up flex flex-col items-center gap-4 p-10 text-center shadow-card">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <CheckIcon className="h-7 w-7" />
            </span>
            <div>
              <p className="text-lg font-semibold text-white">Analysis created</p>
              <p className="mt-1 text-sm text-slate-400">
                Redirecting to your result workspace…
              </p>
            </div>
            <SpinnerIcon className="h-5 w-5 animate-spin text-brand-400" />
          </div>
        )}
      </div>
    </section>
  );
}
