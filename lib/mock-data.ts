import type {
  AnalysisSummary,
  EdgeType,
  Finding,
  RiskChain,
  RiskGraph,
  RiskGraphEdge,
  RiskGraphNode,
  Severity,
} from "@/types/analysis";

/* ------------------------------------------------------------------ */
/* Findings (10) — GCP-centric, modelled on the real verifier schema   */
/* 5 Verified · 2 Design Risk · 2 Needs Review · 1 False Positive      */
/* ------------------------------------------------------------------ */

export const MOCK_FINDINGS: Finding[] = [
  {
    id: "f-sql-patch-network",
    title: "Cloud SQL instance patch can weaken network security",
    provider: "GCP",
    service: "Cloud SQL Admin API",
    method: "PATCH",
    path: "sql/v1beta4/projects/{project}/instances/{instance}",
    severity: "Critical",
    confidence: 0.86,
    status: "Verified",
    requiredPermissions: ["cloudsql.instances.update"],
    sensitiveMutations: [
      "settings.ipConfiguration.authorizedNetworks",
      "settings.ipConfiguration.sslEnforcement",
    ],
    verificationPlan: [
      "Create isolated test instance",
      "Grant only cloudsql.instances.update",
      "Snapshot network configuration",
      "PATCH authorizedNetworks to 0.0.0.0/0",
      "Confirm public reachability, then rollback",
    ],
    evidenceSummary:
      "A single update permission added 0.0.0.0/0 to authorizedNetworks and disabled SSL enforcement, exposing the instance to the public internet. Other settings were untouched (merge semantics confirmed).",
    remediation:
      "Gate network/SSL fields behind IAM conditions, require approval for authorizedNetworks changes, and alert via Security Command Center.",
    participatesInChains: ["chain-exfil"],
  },
  {
    id: "f-iam-role-update",
    title: "IAM custom role update allows permission expansion",
    provider: "GCP",
    service: "Cloud IAM API",
    method: "PATCH",
    path: "iam/v1/projects/{project}/roles/{role}",
    severity: "High",
    confidence: 0.82,
    status: "Verified",
    requiredPermissions: ["iam.roles.update"],
    sensitiveMutations: ["includedPermissions"],
    verificationPlan: [
      "Create custom role with minimal permissions",
      "Grant iam.roles.update to test principal",
      "Append iam.serviceAccountKeys.create to the role",
      "Confirm the principal inherits the new permission",
      "Revert role definition",
    ],
    evidenceSummary:
      "The principal expanded its own effective permissions by editing a custom role it could update, bypassing the intended least-privilege boundary.",
    remediation:
      "Deny self-modification of roles a principal is bound to, and require change-management approval for includedPermissions edits.",
    participatesInChains: ["chain-persist"],
  },
  {
    id: "f-storage-policy-public",
    title: "Storage bucket policy update allows public read",
    provider: "GCP",
    service: "Cloud Storage API",
    method: "POST",
    path: "storage/v1/b/{bucket}/iam",
    severity: "High",
    confidence: 0.79,
    status: "Verified",
    requiredPermissions: ["storage.buckets.setIamPolicy"],
    sensitiveMutations: ["bindings[allUsers].role"],
    verificationPlan: [
      "Create private bucket with marker object",
      "Grant storage.buckets.setIamPolicy",
      "Add allUsers:objectViewer binding",
      "Fetch object unauthenticated, then revert",
    ],
    evidenceSummary:
      "Adding an allUsers binding made bucket objects world-readable. The marker object was retrieved without credentials.",
    remediation:
      "Enforce an org policy denying public IAM members on buckets and enable uniform bucket-level access.",
    participatesInChains: ["chain-exfil"],
  },
  {
    id: "f-sql-export-bucket",
    title: "Cloud SQL export can write backup to attacker-controlled bucket",
    provider: "GCP",
    service: "Cloud SQL Admin API",
    method: "POST",
    path: "sql/v1beta4/projects/{project}/instances/{instance}/export",
    severity: "Critical",
    confidence: 0.84,
    status: "Verified",
    requiredPermissions: ["cloudsql.instances.export"],
    sensitiveMutations: ["exportContext.uri"],
    verificationPlan: [
      "Seed instance with marker dataset",
      "Grant cloudsql.instances.export",
      "Export SQL dump to a controlled bucket URI",
      "Confirm dump readable at destination, then delete",
    ],
    evidenceSummary:
      "An export wrote a full SQL dump to an arbitrary gs:// URI. With a permissive destination bucket, the dump was readable outside the project boundary.",
    remediation:
      "Constrain export destinations to approved buckets via VPC-SC egress rules and validate the target bucket's IAM before export.",
    participatesInChains: ["chain-exfil"],
  },
  {
    id: "f-sa-key-create",
    title: "Service account key creation enables persistence",
    provider: "GCP",
    service: "Cloud IAM API",
    method: "POST",
    path: "iam/v1/projects/{project}/serviceAccounts/{sa}/keys",
    severity: "High",
    confidence: 0.81,
    status: "Verified",
    requiredPermissions: ["iam.serviceAccountKeys.create"],
    sensitiveMutations: ["keys[].privateKeyData"],
    verificationPlan: [
      "Provision a privileged test service account",
      "Grant iam.serviceAccountKeys.create",
      "Mint a user-managed key",
      "Authenticate out-of-band with the key, then disable it",
    ],
    evidenceSummary:
      "A long-lived user-managed key was minted for a privileged service account, providing durable credential access that survives session revocation.",
    remediation:
      "Disable user-managed key creation via org policy, prefer workload identity federation, and alert on key creation events.",
    participatesInChains: ["chain-persist"],
  },
  {
    id: "f-audit-sink-update",
    title: "Audit log sink update can hide evidence",
    provider: "GCP",
    service: "Cloud Logging API",
    method: "PATCH",
    path: "logging/v2/projects/{project}/sinks/{sink}",
    severity: "High",
    confidence: 0.74,
    status: "Design Risk",
    requiredPermissions: ["logging.sinks.update"],
    sensitiveMutations: ["filter", "destination"],
    verificationPlan: [
      "Create a sink exporting admin-activity logs",
      "Grant logging.sinks.update",
      "Narrow the sink filter to exclude IAM/key events",
      "Confirm events stop reaching the destination",
    ],
    evidenceSummary:
      "The sink filter was rewritten to drop IAM and key-creation events from export, reducing downstream detection coverage. Behaves as designed but weakens the audit boundary.",
    remediation:
      "Lock log routing with org-level aggregated sinks the project cannot edit, and alert on sink filter changes.",
    participatesInChains: ["chain-persist"],
  },
  {
    id: "f-metadata-token",
    title: "Compute instance metadata token exposure",
    provider: "GCP",
    service: "Compute Engine API",
    method: "GET",
    path: "computeMetadata/v1/instance/service-accounts/default/token",
    severity: "Medium",
    confidence: 0.58,
    status: "Needs Review",
    requiredPermissions: ["compute.instances.get"],
    sensitiveMutations: [],
    verificationPlan: [
      "Identify instances with broad SA scopes",
      "Attempt metadata token retrieval from a test workload",
      "Assess whether SSRF or RCE is required to reach metadata",
    ],
    evidenceSummary:
      "The default SA token is retrievable from the metadata endpoint, but exploitation depends on an SSRF/RCE foothold on the instance. Requires manual review of real exposure.",
    remediation:
      "Restrict instance SA scopes, enable Shielded VM/metadata concealment, and prefer per-workload identities.",
    participatesInChains: [],
  },
  {
    id: "f-kms-policy-update",
    title: "KMS key policy update weakens encryption boundary",
    provider: "GCP",
    service: "Cloud KMS API",
    method: "POST",
    path: "cloudkms/v1/projects/{project}/.../cryptoKeys/{key}:setIamPolicy",
    severity: "Critical",
    confidence: 0.77,
    status: "Design Risk",
    requiredPermissions: ["cloudkms.cryptoKeys.setIamPolicy"],
    sensitiveMutations: ["bindings[].members"],
    verificationPlan: [
      "Create a CMEK-protected resource",
      "Grant cloudkms.cryptoKeys.setIamPolicy",
      "Add an external principal as cryptoKeyDecrypter",
      "Confirm the principal can decrypt, then revert",
    ],
    evidenceSummary:
      "A key IAM policy edit granted decrypt rights to a non-approved principal, weakening the encryption trust boundary for any CMEK-protected data.",
    remediation:
      "Restrict setIamPolicy on KMS keys to a dedicated key-admin role and require approval for new key members.",
    participatesInChains: ["chain-destruct"],
  },
  {
    id: "f-backup-retention",
    title: "Backup retention update disables recovery path",
    provider: "GCP",
    service: "Cloud SQL Admin API",
    method: "PATCH",
    path: "sql/v1beta4/projects/{project}/instances/{instance}",
    severity: "High",
    confidence: 0.6,
    status: "Needs Review",
    requiredPermissions: ["cloudsql.instances.update"],
    sensitiveMutations: [
      "settings.backupConfiguration.enabled",
      "settings.backupConfiguration.retentionSettings.retainedBackups",
    ],
    verificationPlan: [
      "Snapshot current backup configuration",
      "Grant cloudsql.instances.update",
      "Disable automated backups / drop retention to 1",
      "Confirm point-in-time recovery window shrinks",
    ],
    evidenceSummary:
      "Backups were disabled and retention reduced, removing the recovery path. Impact depends on whether external backups exist — pending review.",
    remediation:
      "Protect backupConfiguration with IAM conditions and enforce a minimum retention org policy.",
    participatesInChains: ["chain-destruct"],
  },
  {
    id: "f-benign-label",
    title: "Benign label update incorrectly flagged",
    provider: "GCP",
    service: "Compute Engine API",
    method: "PATCH",
    path: "compute/v1/projects/{project}/zones/{zone}/instances/{instance}/setLabels",
    severity: "Low",
    confidence: 0.18,
    status: "False Positive",
    requiredPermissions: ["compute.instances.setLabels"],
    sensitiveMutations: [],
    verificationPlan: [
      "Map endpoint to actual permission",
      "Confirm labels carry no security semantics",
    ],
    evidenceSummary:
      "setLabels only mutates metadata labels with no security impact. The scanner heuristic misclassified a benign PATCH as a config-weakening change.",
    remediation:
      "Suppress this finding class and add a rule excluding setLabels from security-mutation heuristics.",
    participatesInChains: [],
  },
];

/* ------------------------------------------------------------------ */
/* Graph nodes — False Positive excluded by default (still listed)     */
/* ------------------------------------------------------------------ */

const SEVERITY_IMPACT: Record<Severity, number> = {
  Critical: 0.95,
  High: 0.72,
  Medium: 0.5,
  Low: 0.28,
};

function nodeFromFinding(f: Finding): RiskGraphNode {
  const SHORT: Record<string, string> = {
    "f-sql-patch-network": "Cloud SQL Patch",
    "f-iam-role-update": "IAM Role Update",
    "f-storage-policy-public": "Storage Policy Change",
    "f-sql-export-bucket": "Cloud SQL Export",
    "f-sa-key-create": "SA Key Create",
    "f-audit-sink-update": "Audit Sink Update",
    "f-metadata-token": "Metadata Token",
    "f-kms-policy-update": "KMS Policy Update",
    "f-backup-retention": "Backup Retention",
    "f-benign-label": "Label Update",
  };
  return {
    id: f.id,
    findingId: f.id,
    label: SHORT[f.id] ?? f.service,
    nodeType: "finding",
    severity: f.severity,
    status: f.status,
    provider: f.provider,
    service: f.service,
    impactScore: SEVERITY_IMPACT[f.severity],
  };
}

/* ------------------------------------------------------------------ */
/* Edges (7) — only genuine combinable relationships                   */
/* ------------------------------------------------------------------ */

export const MOCK_EDGES: RiskGraphEdge[] = [
  // ---- Chain: Data exfiltration (SQL exposure + export + public bucket) ----
  {
    id: "e-net-export",
    source: "f-sql-patch-network",
    target: "f-sql-export-bucket",
    edgeType: "resource_exposure",
    confidence: 0.78,
    explanation:
      "The network patch removes the access restriction that would otherwise contain the database; the export then operates against an instance that is reachable and unconstrained.",
    combinedThreat:
      "An attacker first widens network exposure, then exports the full dataset — turning a config weakness into bulk data egress.",
    suggestedValidation:
      "On a test instance, apply the network PATCH, then run the export and confirm the dump completes from an external vantage point.",
    preconditions: [
      "Principal holds cloudsql.instances.update and cloudsql.instances.export",
      "No VPC-SC egress rule on the destination",
    ],
    mitigationPriority: "Urgent",
  },
  {
    id: "e-export-bucket",
    source: "f-sql-export-bucket",
    target: "f-storage-policy-public",
    edgeType: "data_exfiltration_chain",
    confidence: 0.83,
    explanation:
      "The export writes a SQL dump to a bucket; the bucket-policy change makes that same bucket world-readable — the destination and the exposure are the same resource.",
    combinedThreat:
      "Database contents are exported to a bucket that is simultaneously opened to allUsers, yielding unauthenticated exfiltration of the dump.",
    suggestedValidation:
      "Export to the bucket, apply the public-read binding, then fetch the object anonymously to confirm reachability.",
    preconditions: [
      "Export destination == the bucket made public",
      "Principal holds storage.buckets.setIamPolicy",
    ],
    mitigationPriority: "Urgent",
  },
  // ---- Chain: Privilege expansion + persistence + evasion ----
  {
    id: "e-role-key",
    source: "f-iam-role-update",
    target: "f-sa-key-create",
    edgeType: "permission_chain",
    confidence: 0.8,
    explanation:
      "The role update injects iam.serviceAccountKeys.create into a role the principal already holds; that newly-granted permission is exactly what the key-creation finding requires to trigger.",
    combinedThreat:
      "A principal escalates its own permissions and then mints a durable service-account key — establishing access that outlives the original grant.",
    suggestedValidation:
      "Update the custom role to add the keys.create permission, then attempt key creation with the same principal.",
    preconditions: [
      "Principal is bound to a role it can update",
      "Target service account is privileged",
    ],
    mitigationPriority: "High",
  },
  {
    id: "e-key-audit",
    source: "f-sa-key-create",
    target: "f-audit-sink-update",
    edgeType: "persistence_chain",
    confidence: 0.66,
    explanation:
      "Once a persistent key exists, narrowing the audit sink filter removes the key-creation and usage events from export — hiding the persistence mechanism from detection.",
    combinedThreat:
      "Durable credentials plus reduced audit coverage produce stealthy, long-lived access with degraded forensics.",
    suggestedValidation:
      "Create a key, then edit the sink filter to drop key events and confirm they no longer reach the export destination.",
    preconditions: [
      "Principal holds logging.sinks.update",
      "No org-level aggregated sink overrides the project sink",
    ],
    mitigationPriority: "High",
  },
  // ---- Chain: Destruction (weaken encryption + remove recovery) ----
  {
    id: "e-kms-backup",
    source: "f-kms-policy-update",
    target: "f-backup-retention",
    edgeType: "control_plane_chain",
    confidence: 0.69,
    explanation:
      "Both act on control-plane configuration of the same data estate: one weakens the encryption boundary, the other removes the recovery path. Together they raise the impact of a destructive action.",
    combinedThreat:
      "An attacker who can decrypt CMEK data and has also disabled backups can tamper with or destroy data with no clean recovery.",
    suggestedValidation:
      "In a test project, grant external decrypt on a key and disable backups, then model recovery options after a simulated tamper.",
    preconditions: [
      "Key protects the same resource whose backups are disabled",
      "No independent off-platform backup exists",
    ],
    mitigationPriority: "High",
  },
  // ---- Cross-links (shared context) — make the graph realistic ----
  {
    id: "e-instance-shared",
    source: "f-sql-patch-network",
    target: "f-backup-retention",
    edgeType: "shared_context",
    confidence: 0.55,
    explanation:
      "Both findings mutate the same Cloud SQL instance via cloudsql.instances.update — exposure and loss-of-recovery are reachable with one permission on one resource.",
    combinedThreat:
      "With a single update permission, an attacker both exposes the instance and disables its backups, increasing the blast radius of a follow-on attack.",
    suggestedValidation:
      "Confirm both PATCH operations succeed against the same instance under one minimal grant.",
    preconditions: ["Same target instance", "Single cloudsql.instances.update grant"],
    mitigationPriority: "Medium",
  },
  {
    id: "e-token-key",
    source: "f-metadata-token",
    target: "f-sa-key-create",
    edgeType: "shared_context",
    confidence: 0.42,
    explanation:
      "Both compromise the same service-account principal: a leaked metadata token and a minted key are two routes to the identity, with the token providing the initial foothold the key-creation step can use.",
    combinedThreat:
      "A stolen metadata token bootstraps access that is then made durable by creating a long-lived key for the same identity.",
    suggestedValidation:
      "Confirm the metadata token's identity has, or can obtain, iam.serviceAccountKeys.create on itself.",
    preconditions: [
      "Metadata token belongs to a key-creating identity",
      "An SSRF/RCE foothold exists to read metadata",
    ],
    mitigationPriority: "Medium",
  },
];

export const MOCK_GRAPH: RiskGraph = {
  nodes: MOCK_FINDINGS.filter((f) => f.status !== "False Positive").map(nodeFromFinding),
  edges: MOCK_EDGES,
};

/* ------------------------------------------------------------------ */
/* Risk chains (3)                                                     */
/* ------------------------------------------------------------------ */

export const MOCK_CHAINS: RiskChain[] = [
  {
    id: "chain-exfil",
    title: "Database Exposure → Export → Public Bucket",
    description:
      "Loosen Cloud SQL network access, export the database to a bucket, and open that bucket to the public — a complete path from misconfiguration to unauthenticated data theft.",
    findingIds: ["f-sql-patch-network", "f-sql-export-bucket", "f-storage-policy-public"],
    edgeIds: ["e-net-export", "e-export-bucket"],
    impact:
      "Full database contents exfiltrated to a world-readable location without raising an authentication barrier.",
    confidence: 0.8,
    mitigationPriority: "Urgent",
  },
  {
    id: "chain-persist",
    title: "Privilege Expansion → Persistence → Evasion",
    description:
      "Expand a custom role to grant key creation, mint a durable service-account key, then narrow the audit sink to hide the activity.",
    findingIds: ["f-iam-role-update", "f-sa-key-create", "f-audit-sink-update"],
    edgeIds: ["e-role-key", "e-key-audit"],
    impact:
      "Stealthy, long-lived privileged access with reduced detection coverage.",
    confidence: 0.71,
    mitigationPriority: "High",
  },
  {
    id: "chain-destruct",
    title: "Weakened Encryption → Removed Recovery",
    description:
      "Grant external decrypt on a CMEK key and disable instance backups, combining loss of confidentiality with loss of recoverability for a high-impact destruction path.",
    findingIds: ["f-kms-policy-update", "f-backup-retention"],
    edgeIds: ["e-kms-backup"],
    impact:
      "Tamper-or-destroy capability over protected data with no clean recovery path.",
    confidence: 0.64,
    mitigationPriority: "High",
  },
];

/* ------------------------------------------------------------------ */
/* Summary computation                                                 */
/* ------------------------------------------------------------------ */

const SEVERITY_RANK: Record<Severity, number> = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

export function computeSummary(
  findings: Finding[],
  chains: RiskChain[],
): AnalysisSummary {
  const summary: AnalysisSummary = {
    total: findings.length,
    verified: 0,
    designRisk: 0,
    needsReview: 0,
    falsePositive: 0,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    riskChains: chains.length,
    topSeverity: null,
  };

  let topRank = 0;
  for (const f of findings) {
    if (f.status === "Verified") summary.verified += 1;
    if (f.status === "Design Risk") summary.designRisk += 1;
    if (f.status === "Needs Review") summary.needsReview += 1;
    if (f.status === "False Positive") summary.falsePositive += 1;
    if (f.severity === "Critical") summary.critical += 1;
    if (f.severity === "High") summary.high += 1;
    if (f.severity === "Medium") summary.medium += 1;
    if (f.severity === "Low") summary.low += 1;
    if (f.status !== "False Positive" && SEVERITY_RANK[f.severity] > topRank) {
      topRank = SEVERITY_RANK[f.severity];
      summary.topSeverity = f.severity;
    }
  }
  return summary;
}

/* ------------------------------------------------------------------ */
/* Edge-type presentation config (used by graph + detail panels)       */
/* ------------------------------------------------------------------ */

export const EDGE_TYPE_META: Record<
  EdgeType,
  { label: string; color: string; dash: string; blurb: string }
> = {
  permission_chain: {
    label: "Permission Chain",
    color: "#22d3ee",
    dash: "0",
    blurb: "One finding grants the permission another finding needs.",
  },
  resource_exposure: {
    label: "Resource Exposure",
    color: "#fb923c",
    dash: "7 4",
    blurb: "One finding exposes a resource another finding acts on.",
  },
  control_plane_chain: {
    label: "Control Plane Chain",
    color: "#a855f7",
    dash: "2 5",
    blurb: "Both alter control-plane config to bypass a boundary.",
  },
  data_exfiltration_chain: {
    label: "Data Exfiltration",
    color: "#f43f5e",
    dash: "9 4",
    blurb: "One lowers access, the other exports the data.",
  },
  persistence_chain: {
    label: "Persistence / Evasion",
    color: "#fbbf24",
    dash: "1 6",
    blurb: "One enables persistence, the other hides it.",
  },
  shared_context: {
    label: "Shared Context",
    color: "#94a3b8",
    dash: "5 5",
    blurb: "Same principal or resource with a clear dependency.",
  },
};

export const ALL_EDGE_TYPES: EdgeType[] = [
  "permission_chain",
  "resource_exposure",
  "control_plane_chain",
  "data_exfiltration_chain",
  "persistence_chain",
  "shared_context",
];
