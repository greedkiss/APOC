"use client";

import { memo } from "react";
import { Handle, Position } from "reactflow";
import type { CloudProvider, FindingStatus, Severity } from "@/types/analysis";

export interface RiskFlowNodeData {
  label: string;
  service: string;
  severity: Severity;
  status: FindingStatus;
  provider: CloudProvider;
  impactScore: number;
  inChain: boolean;
  dimmed: boolean;
  selected: boolean;
}

const STATUS_FILL: Record<FindingStatus, { ring: string; bg: string; glow: string; text: string }> = {
  Verified: {
    ring: "ring-emerald-400/60",
    bg: "bg-emerald-500/25",
    glow: "shadow-[0_0_22px_-2px_rgba(52,211,153,0.6)]",
    text: "text-emerald-200",
  },
  "Design Risk": {
    ring: "ring-violet-400/60",
    bg: "bg-violet-500/25",
    glow: "shadow-[0_0_22px_-2px_rgba(168,85,247,0.6)]",
    text: "text-violet-200",
  },
  "Needs Review": {
    ring: "ring-amber-300/60",
    bg: "bg-amber-400/25",
    glow: "shadow-[0_0_22px_-2px_rgba(251,191,36,0.55)]",
    text: "text-amber-100",
  },
  "False Positive": {
    ring: "ring-slate-400/50",
    bg: "bg-slate-500/25",
    glow: "",
    text: "text-slate-300",
  },
};

// Provider encoded as border style on an outer ring.
const PROVIDER_BORDER: Record<CloudProvider, string> = {
  GCP: "border-solid",
  AWS: "border-dashed",
  Azure: "border-dotted",
};

function RiskFlowNodeComponent({ data }: { data: RiskFlowNodeData }) {
  const fill = STATUS_FILL[data.status];
  // diameter scales with impact: ~46px (Low) → ~74px (Critical)
  const size = Math.round(44 + data.impactScore * 32);

  return (
    <div
      className={`flex flex-col items-center transition-opacity duration-200 ${
        data.dimmed ? "opacity-25" : "opacity-100"
      }`}
    >
      <Handle type="target" position={Position.Top} className="!h-1 !w-1 !border-0 !bg-transparent" />
      <div
        className={`relative flex items-center justify-center rounded-full border-2 ${PROVIDER_BORDER[data.provider]} ${fill.ring.replace("ring-", "border-")} ${fill.bg} ${
          data.dimmed ? "" : fill.glow
        } ${data.selected ? "ring-4 ring-white/70" : "ring-1 ring-white/10"}`}
        style={{ width: size, height: size }}
      >
        {/* provider letter */}
        <span className={`font-mono text-[10px] font-bold ${fill.text}`}>
          {data.provider}
        </span>
        {/* in-chain marker */}
        {data.inChain && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500 text-[8px] font-bold text-white ring-2 ring-ink-900">
            ⛓
          </span>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} className="!h-1 !w-1 !border-0 !bg-transparent" />

      <div
        className={`mt-1.5 max-w-[120px] text-center text-[11px] font-semibold leading-tight ${
          data.selected ? "text-white" : "text-slate-300"
        }`}
      >
        {data.label}
      </div>
    </div>
  );
}

export default memo(RiskFlowNodeComponent);
