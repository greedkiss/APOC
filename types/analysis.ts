/* ------------------------------------------------------------------ */
/* Core enums                                                          */
/* ------------------------------------------------------------------ */

export type Severity = "Critical" | "High" | "Medium" | "Low";

export type FindingStatus =
  | "Verified"
  | "Design Risk"
  | "Needs Review"
  | "False Positive";

export type CloudProvider = "GCP" | "AWS" | "Azure";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type AnalysisStatus = "Completed" | "Running" | "Failed";

export type MitigationPriority = "Urgent" | "High" | "Medium" | "Low";

/**
 * The six relationship types that justify connecting two findings into a
 * combinable threat. Findings are ONLY linked when one of these holds — the
 * graph is intentionally sparse, not a fully-connected mesh of confirmed bugs.
 */
export type EdgeType =
  | "permission_chain"
  | "resource_exposure"
  | "control_plane_chain"
  | "data_exfiltration_chain"
  | "persistence_chain"
  | "shared_context";

/* ------------------------------------------------------------------ */
/* Finding                                                             */
/* ------------------------------------------------------------------ */

export interface Finding {
  id: string;
  title: string;
  provider: CloudProvider;
  service: string;
  method: HttpMethod;
  path: string;
  severity: Severity;
  /** 0..1 model confidence */
  confidence: number;
  status: FindingStatus;
  requiredPermissions: string[];
  sensitiveMutations: string[];
  verificationPlan: string[];
  evidenceSummary: string;
  remediation: string;
  /** ids of RiskChains this finding participates in */
  participatesInChains: string[];
}

/* ------------------------------------------------------------------ */
/* Risk graph                                                          */
/* ------------------------------------------------------------------ */

export interface RiskGraphNode {
  id: string;
  findingId: string;
  /** short label, e.g. "Cloud SQL Patch" */
  label: string;
  nodeType: "finding";
  severity: Severity;
  status: FindingStatus;
  provider: CloudProvider;
  service: string;
  /** 0..1 — drives node size in the graph */
  impactScore: number;
}

export interface RiskGraphEdge {
  id: string;
  /** source/target reference RiskGraphNode.id (== Finding.id here) */
  source: string;
  target: string;
  edgeType: EdgeType;
  /** 0..1 — drives edge thickness/opacity */
  confidence: number;
  /** why these two findings are connected */
  explanation: string;
  /** combined threat scenario if both are exploited together */
  combinedThreat: string;
  /** how to validate the combined risk */
  suggestedValidation: string;
  /** what must already be true for the chain to work */
  preconditions: string[];
  mitigationPriority: MitigationPriority;
}

export interface RiskGraph {
  nodes: RiskGraphNode[];
  edges: RiskGraphEdge[];
}

/* ------------------------------------------------------------------ */
/* Risk chain                                                          */
/* ------------------------------------------------------------------ */

export interface RiskChain {
  id: string;
  title: string;
  description: string;
  findingIds: string[];
  edgeIds: string[];
  impact: string;
  /** 0..1 aggregate confidence of the chain */
  confidence: number;
  mitigationPriority: MitigationPriority;
}

/* ------------------------------------------------------------------ */
/* Analysis record (the localStorage unit)                            */
/* ------------------------------------------------------------------ */

export interface AnalysisSummary {
  total: number;
  verified: number;
  designRisk: number;
  needsReview: number;
  falsePositive: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  riskChains: number;
  topSeverity: Severity | null;
}

export interface AnalysisRecord {
  id: string;
  fileName: string;
  /** ISO string */
  uploadedAt: string;
  status: AnalysisStatus;
  fileSize: number;
  summary: AnalysisSummary;
  findings: Finding[];
  graph: RiskGraph;
  riskChains: RiskChain[];
}

/* ------------------------------------------------------------------ */
/* UI helper unions                                                    */
/* ------------------------------------------------------------------ */

export type FindingListFilter =
  | "all"
  | "verified"
  | "in_chain"
  | "critical_high"
  | "needs_review";

export type GraphLayout = "force" | "service" | "severity";

export type EdgeTypeFilter = EdgeType | "all";
