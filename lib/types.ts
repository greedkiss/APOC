export type Severity = "Critical" | "High" | "Medium" | "Low";

export type RiskStatus =
  | "Verified"
  | "Design Risk"
  | "False Positive"
  | "Needs Review";

export type CloudProvider = "GCP" | "AWS" | "Azure";

export interface Finding {
  id: string;
  title: string;
  provider: CloudProvider;
  service: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  severity: Severity;
  /** 0..1 */
  confidence: number;
  status: RiskStatus;
  description: string;
  requiredPermission: string;
  sensitiveMutations: string[];
  verificationPlan: string[];
  evidenceSummary: string;
  recommendedRemediation: string;
}

export interface OverviewStats {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  verified: number;
  needsReview: number;
  falsePositive: number;
}

/** Lightweight shape parsed from an uploaded JSON file. */
export interface ParsedUpload {
  fileName: string;
  /** bytes */
  fileSize: number;
  findingCount: number;
  /** best-effort preview of finding titles found in the file */
  sampleTitles: string[];
  raw: unknown;
}
