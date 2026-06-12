"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  MiniMap,
  Panel,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from "reactflow";
import "reactflow/dist/style.css";

import type {
  EdgeTypeFilter,
  Finding,
  GraphLayout,
  RiskGraph as RiskGraphData,
} from "@/types/analysis";
import { ALL_EDGE_TYPES, EDGE_TYPE_META } from "@/lib/mock-data";
import { computeLayout } from "@/lib/graph-layout";
import RiskFlowNode, { type RiskFlowNodeData } from "./RiskFlowNode";

const nodeTypes = { risk: RiskFlowNode };

interface Props {
  graph: RiskGraphData;
  findings: Finding[];
  selectedFindingId: string | null;
  selectedEdgeId: string | null;
  onSelectFinding: (id: string | null) => void;
  onSelectEdge: (id: string | null) => void;
}

const LAYOUTS: { value: GraphLayout; label: string }[] = [
  { value: "force", label: "Force" },
  { value: "service", label: "Service" },
  { value: "severity", label: "Severity" },
];

const STATUS_MINIMAP: Record<string, string> = {
  Verified: "#34d399",
  "Design Risk": "#a855f7",
  "Needs Review": "#fbbf24",
  "False Positive": "#94a3b8",
};

export default function RiskGraph({
  graph,
  findings,
  selectedFindingId,
  selectedEdgeId,
  onSelectFinding,
  onSelectEdge,
}: Props) {
  const [layout, setLayout] = useState<GraphLayout>("force");
  const [onlyConfirmed, setOnlyConfirmed] = useState(false);
  const [edgeFilter, setEdgeFilter] = useState<EdgeTypeFilter>("all");
  const [hover, setHover] = useState<{ x: number; y: number; edgeId: string } | null>(
    null,
  );

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const instance = useRef<ReactFlowInstance | null>(null);

  const findingById = useMemo(() => {
    const m = new Map<string, Finding>();
    findings.forEach((f) => m.set(f.id, f));
    return m;
  }, [findings]);

  const edgeById = useMemo(() => {
    const m = new Map<string, RiskGraphData["edges"][number]>();
    graph.edges.forEach((e) => m.set(e.id, e));
    return m;
  }, [graph.edges]);

  /* ---- visible structural sets ---- */
  const visibleNodes = useMemo(
    () =>
      graph.nodes.filter((n) =>
        onlyConfirmed
          ? n.status === "Verified" || n.status === "Design Risk"
          : true,
      ),
    [graph.nodes, onlyConfirmed],
  );

  const visibleNodeIds = useMemo(
    () => new Set(visibleNodes.map((n) => n.id)),
    [visibleNodes],
  );

  const visibleEdges = useMemo(
    () =>
      graph.edges.filter(
        (e) =>
          (edgeFilter === "all" || e.edgeType === edgeFilter) &&
          visibleNodeIds.has(e.source) &&
          visibleNodeIds.has(e.target),
      ),
    [graph.edges, edgeFilter, visibleNodeIds],
  );

  /* ---- highlight / dimming sets ---- */
  const activeNodeIds = useMemo<Set<string> | null>(() => {
    if (selectedEdgeId) {
      const e = edgeById.get(selectedEdgeId);
      return e ? new Set([e.source, e.target]) : null;
    }
    if (selectedFindingId) {
      const set = new Set<string>([selectedFindingId]);
      for (const e of visibleEdges) {
        if (e.source === selectedFindingId) set.add(e.target);
        if (e.target === selectedFindingId) set.add(e.source);
      }
      return set;
    }
    return null;
  }, [selectedEdgeId, selectedFindingId, visibleEdges, edgeById]);

  const decorateNodeData = useCallback(
    (id: string, base: Omit<RiskFlowNodeData, "dimmed" | "selected">): RiskFlowNodeData => ({
      ...base,
      dimmed: activeNodeIds ? !activeNodeIds.has(id) : false,
      selected: id === selectedFindingId,
    }),
    [activeNodeIds, selectedFindingId],
  );

  /* ---- structural rebuild: positions (layout / filter / graph) ---- */
  const positions = useMemo(
    () => computeLayout(visibleNodes, visibleEdges, layout),
    [visibleNodes, visibleEdges, layout],
  );

  useEffect(() => {
    const built: Node<RiskFlowNodeData>[] = visibleNodes.map((n) => {
      const finding = findingById.get(n.findingId);
      return {
        id: n.id,
        type: "risk",
        position: positions[n.id] ?? { x: 0, y: 0 },
        data: decorateNodeData(n.id, {
          label: n.label,
          service: n.service,
          severity: n.severity,
          status: n.status,
          provider: n.provider,
          impactScore: n.impactScore,
          inChain: (finding?.participatesInChains.length ?? 0) > 0,
        }),
      };
    });
    setNodes(built);
    const id = requestAnimationFrame(() =>
      instance.current?.fitView({ padding: 0.2, duration: 400 }),
    );
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [positions, visibleNodes, findingById]);

  /* ---- decoration-only update on selection change (preserves drag pos) ---- */
  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: {
          ...n.data,
          dimmed: activeNodeIds ? !activeNodeIds.has(n.id) : false,
          selected: n.id === selectedFindingId,
        },
      })),
    );
  }, [activeNodeIds, selectedFindingId, setNodes]);

  /* ---- edges rebuild ---- */
  useEffect(() => {
    const built: Edge[] = visibleEdges.map((e) => {
      const meta = EDGE_TYPE_META[e.edgeType];
      const isSelected = e.id === selectedEdgeId;
      const related =
        !!selectedFindingId &&
        (e.source === selectedFindingId || e.target === selectedFindingId);
      const dim =
        (!!selectedFindingId && !related) ||
        (!!selectedEdgeId && !isSelected);
      const width = 1.4 + e.confidence * 3.8 + (isSelected ? 1.6 : 0);
      return {
        id: e.id,
        source: e.source,
        target: e.target,
        type: "default",
        animated: isSelected,
        style: {
          stroke: isSelected ? "#e2e8f0" : meta.color,
          strokeWidth: width,
          strokeDasharray: meta.dash === "0" ? undefined : meta.dash,
          opacity: dim ? 0.12 : 0.35 + e.confidence * 0.5,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isSelected ? "#e2e8f0" : meta.color,
          width: 16,
          height: 16,
        },
        data: { edgeId: e.id },
      };
    });
    setEdges(built);
  }, [visibleEdges, selectedFindingId, selectedEdgeId, setEdges]);

  /* ---- interactions ---- */
  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      onSelectFinding(node.id);
    },
    [onSelectFinding],
  );

  const onEdgeClick = useCallback(
    (_: React.MouseEvent, edge: Edge) => {
      onSelectEdge(edge.id);
    },
    [onSelectEdge],
  );

  const onPaneClick = useCallback(() => {
    onSelectFinding(null);
    onSelectEdge(null);
  }, [onSelectFinding, onSelectEdge]);

  const hoveredEdge = hover ? edgeById.get(hover.edgeId) : null;

  return (
    <div className="relative h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        onEdgeMouseEnter={(e, edge) =>
          setHover({ x: e.clientX, y: e.clientY, edgeId: edge.id })
        }
        onEdgeMouseMove={(e, edge) =>
          setHover({ x: e.clientX, y: e.clientY, edgeId: edge.id })
        }
        onEdgeMouseLeave={() => setHover(null)}
        onInit={(inst) => {
          instance.current = inst;
          inst.fitView({ padding: 0.2 });
        }}
        fitView
        minZoom={0.3}
        maxZoom={2.2}
        proOptions={{ hideAttribution: true }}
        className="bg-transparent"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={26}
          size={1}
          color="rgba(255,255,255,0.07)"
        />
        <Controls
          showInteractive={false}
          className="!rounded-lg !border !border-white/10 !bg-ink-850/90 !shadow-none [&_button]:!border-white/10 [&_button]:!bg-transparent [&_button:hover]:!bg-white/10 [&_button_svg]:!fill-slate-300"
        />
        <MiniMap
          pannable
          zoomable
          className="!rounded-lg !border !border-white/10 !bg-ink-900/90"
          maskColor="rgba(7,10,22,0.7)"
          nodeColor={(n) =>
            STATUS_MINIMAP[(n.data as RiskFlowNodeData)?.status] ?? "#64748b"
          }
        />

        {/* Layout + filter toolbar */}
        <Panel position="top-left" className="!m-3">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-ink-850/90 p-2 backdrop-blur-md">
            <div className="flex items-center rounded-lg bg-white/5 p-0.5">
              {LAYOUTS.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => setLayout(l.value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    layout === l.value
                      ? "bg-brand-500/30 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setOnlyConfirmed((v) => !v)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                onlyConfirmed
                  ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-inset ring-emerald-500/40"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              Verified / Design only
            </button>

            <select
              value={edgeFilter}
              onChange={(e) => setEdgeFilter(e.target.value as EdgeTypeFilter)}
              className="rounded-lg border border-white/10 bg-ink-850 px-2 py-1.5 text-xs text-slate-200 outline-none hover:border-white/20 focus:border-brand-500/60"
            >
              <option value="all">All chain types</option>
              {ALL_EDGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {EDGE_TYPE_META[t].label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                instance.current?.fitView({ padding: 0.2, duration: 400 })
              }
              className="rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
            >
              Fit view
            </button>
          </div>
        </Panel>

        {/* Legend */}
        <Panel position="bottom-left" className="!m-3">
          <div className="hidden flex-col gap-1.5 rounded-xl border border-white/10 bg-ink-850/90 p-3 text-[11px] backdrop-blur-md sm:flex">
            <span className="mb-0.5 font-semibold uppercase tracking-wide text-slate-400">
              Node status
            </span>
            <div className="flex flex-wrap gap-x-3 gap-y-1">
              {[
                ["Verified", "#34d399"],
                ["Design Risk", "#a855f7"],
                ["Needs Review", "#fbbf24"],
              ].map(([label, color]) => (
                <span key={label} className="inline-flex items-center gap-1.5 text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: color }}
                  />
                  {label}
                </span>
              ))}
            </div>
          </div>
        </Panel>
      </ReactFlow>

      {/* Edge hover tooltip */}
      {hover && hoveredEdge && (
        <div
          className="pointer-events-none fixed z-50 max-w-xs rounded-lg border border-white/10 bg-ink-900/95 p-3 text-xs shadow-glow backdrop-blur-md"
          style={{ left: hover.x + 14, top: hover.y + 14 }}
        >
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: EDGE_TYPE_META[hoveredEdge.edgeType].color }}
            />
            <span className="font-semibold text-white">
              {EDGE_TYPE_META[hoveredEdge.edgeType].label}
            </span>
            <span className="ml-auto font-mono text-slate-400">
              {Math.round(hoveredEdge.confidence * 100)}%
            </span>
          </div>
          <p className="mt-1.5 leading-relaxed text-slate-300">
            {hoveredEdge.explanation}
          </p>
          <p className="mt-1.5 text-[10px] uppercase tracking-wide text-slate-500">
            Click edge for full chain detail
          </p>
        </div>
      )}
    </div>
  );
}
