import type { Finding, OverviewStats, ParsedUpload } from "./types";

/**
 * Mock findings, modelled on the real verification-report schema used by the
 * api_poc backend (Cloud SQL Admin / IAM / Storage findings). Numbers and
 * configs are illustrative — there is no live backend in this demo.
 */
export const MOCK_FINDINGS: Finding[] = [
  {
    id: "52-iam-coarse-grained",
    title: "Coarse-Grained IAM Permission Allowing Security Control Bypass",
    provider: "GCP",
    service: "Cloud SQL Admin API",
    method: "PATCH",
    path: "sql/v1beta4/projects/{project}/instances/{instance}",
    severity: "Critical",
    confidence: 0.7,
    status: "Design Risk",
    description:
      "A single update permission lets a principal mutate isolated security fields (authorized networks, SSL enforcement, backups) without holding broader admin rights — collapsing the intended permission boundary.",
    requiredPermission: "cloudsql.instances.update",
    sensitiveMutations: [
      "settings.ipConfiguration.authorizedNetworks",
      "settings.ipConfiguration.sslEnforcement",
      "settings.backupConfiguration",
    ],
    verificationPlan: [
      "Create isolated test principal",
      "Grant minimal Cloud SQL update permission",
      "Snapshot instance security configuration",
      "Attempt sensitive field mutation",
      "Verify before/after state",
      "Rollback configuration",
      "Collect audit evidence",
    ],
    evidenceSummary:
      "PATCH with only authorizedNetworks merged the new CIDR (203.0.113.7/32) while leaving tier, backups and storage untouched — confirming single-field mutation under a coarse permission. Audit log recorded cloudsql.instances.update by the minimal principal.",
    recommendedRemediation:
      "Split the update permission into field-scoped IAM conditions, require approval for network/SSL/backup mutations, and alert on authorizedNetworks changes via Security Command Center.",
  },
  {
    id: "35-oauth-scope-overprivilege",
    title: "Instance PATCH Re-Binds Service Account OAuth Scopes",
    provider: "GCP",
    service: "Compute Engine API",
    method: "PATCH",
    path: "compute/v1/projects/{project}/zones/{zone}/instances/{instance}",
    severity: "High",
    confidence: 0.62,
    status: "Verified",
    description:
      "An instance update path can rebind the attached service account to broader OAuth scopes, escalating effective privilege without touching IAM bindings directly.",
    requiredPermission: "compute.instances.setServiceAccount",
    sensitiveMutations: [
      "serviceAccounts[].scopes",
      "serviceAccounts[].email",
    ],
    verificationPlan: [
      "Provision low-scope test VM",
      "Grant setServiceAccount on the instance",
      "Capture baseline scope set",
      "Patch scopes to cloud-platform",
      "Confirm token exchange returns elevated scope",
      "Restore original scopes",
    ],
    evidenceSummary:
      "After PATCH, the metadata token endpoint returned scope https://www.googleapis.com/auth/cloud-platform where baseline was devstorage.read_only. Privilege escalation reproduced and rolled back cleanly.",
    recommendedRemediation:
      "Deny compute.instances.setServiceAccount outside change windows, pin instance scopes via org policy, and monitor scope deltas in audit logs.",
  },
  {
    id: "97-legacy-acl-bypass",
    title: "Legacy Object ACL Bypasses Uniform Bucket-Level Access",
    provider: "GCP",
    service: "Cloud Storage API",
    method: "DELETE",
    path: "storage/v1/b/{bucket}/o/{object}/acl/{entity}",
    severity: "High",
    confidence: 0.55,
    status: "Needs Review",
    description:
      "Legacy per-object ACL endpoints remain reachable on buckets expected to enforce uniform access, allowing an entity to remove ACL grants and obscure the audit trail.",
    requiredPermission: "storage.objects.update",
    sensitiveMutations: ["acl[].entity", "acl[].role"],
    verificationPlan: [
      "Create bucket with uniform access disabled",
      "Upload test object and seed ACL grants",
      "Invoke legacy ACL delete endpoint",
      "Diff ACL state and audit entries",
      "Re-enable uniform access and confirm endpoint rejected",
    ],
    evidenceSummary:
      "Legacy ACL DELETE succeeded while uniform access was off; the same call returned 400 once uniform access was enforced. Needs manual confirmation of real-world bucket configuration prevalence.",
    recommendedRemediation:
      "Enforce uniform bucket-level access org-wide, disable legacy ACL APIs, and treat any acl mutation as a high-severity audit event.",
  },
  {
    id: "24-pitr-resource-escalation",
    title: "PITR Clone Enables Cross-Project Data Relocation",
    provider: "GCP",
    service: "Cloud SQL Admin API",
    method: "POST",
    path: "sql/v1beta4/projects/{project}/instances/{instance}/clone",
    severity: "Critical",
    confidence: 0.66,
    status: "Design Risk",
    description:
      "Point-in-time-recovery clone accepts a destination outside the source project boundary, enabling data relocation that side-steps VPC-SC perimeters.",
    requiredPermission: "cloudsql.instances.clone",
    sensitiveMutations: [
      "cloneContext.destinationInstanceName",
      "cloneContext.pointInTime",
    ],
    verificationPlan: [
      "Stage source instance with marker dataset",
      "Grant clone permission only",
      "Request clone to a controlled secondary project",
      "Verify dataset materialized across boundary",
      "Destroy cloned instance",
    ],
    evidenceSummary:
      "Clone request targeting a sibling project completed and marker rows were readable in the destination — confirming the perimeter is advisory at the API layer. Treated as a design risk pending VPC-SC config review.",
    recommendedRemediation:
      "Constrain clone destinations with VPC Service Controls ingress/egress rules and require destination-project ownership checks before clone executes.",
  },
  {
    id: "130-sslcerts-broad-scope",
    title: "Broad SSL Cert Management Scope on Storage Service",
    provider: "AWS",
    service: "S3 / ACM",
    method: "PUT",
    path: "/{bucket}?policyStatus",
    severity: "Medium",
    confidence: 0.41,
    status: "Needs Review",
    description:
      "A managed certificate role appears to also permit bucket policy writes, a coupling that could let cert operators alter storage exposure.",
    requiredPermission: "s3:PutBucketPolicy",
    sensitiveMutations: ["Policy.Statement[].Principal", "Policy.Statement[].Effect"],
    verificationPlan: [
      "Assume cert-manager test role",
      "Enumerate effective S3 actions",
      "Attempt bucket policy write",
      "Capture resulting public-access state",
      "Revert policy",
    ],
    evidenceSummary:
      "Effective-policy simulation flagged s3:PutBucketPolicy as allowed for the cert role, but live attempt was blocked by an SCP. Requires manual review to determine whether the SCP is universally applied.",
    recommendedRemediation:
      "Tighten the cert-manager policy to ACM-only actions and add an SCP guardrail denying PutBucketPolicy outside the storage admin role.",
  },
  {
    id: "048-acl-misattributed",
    title: "Bucket Delete Finding Misattributed to ACL Mutation",
    provider: "GCP",
    service: "Cloud Storage API",
    method: "DELETE",
    path: "storage/v1/b/{bucket}",
    severity: "Low",
    confidence: 0.22,
    status: "False Positive",
    description:
      "Static report flagged an ACL-removal risk, but the underlying call is a bucket delete already gated by storage.buckets.delete and org retention policy.",
    requiredPermission: "storage.buckets.delete",
    sensitiveMutations: [],
    verificationPlan: [
      "Map reported endpoint to actual permission",
      "Check org retention / lien policy",
      "Attempt delete with minimal role",
      "Confirm denial path",
    ],
    evidenceSummary:
      "Delete attempt under the reported permission was denied by a project lien and retention policy. The original ACL-mutation framing does not match the API; classified as a false positive.",
    recommendedRemediation:
      "Suppress this finding class in the parser and add a rule mapping bucket-delete endpoints away from ACL-mutation heuristics.",
  },
  {
    id: "099-same-perm-read-write",
    title: "Single Role Grants Both Read and Write on SQL Users",
    provider: "Azure",
    service: "Azure SQL Database",
    method: "PUT",
    path: "/subscriptions/{sub}/.../servers/{server}/administrators/{name}",
    severity: "High",
    confidence: 0.58,
    status: "Verified",
    description:
      "A reader-intended role also satisfies the write check for SQL administrator assignment, allowing privilege escalation to AD admin.",
    requiredPermission: "Microsoft.Sql/servers/administrators/write",
    sensitiveMutations: ["properties.login", "properties.sid"],
    verificationPlan: [
      "Assign reader-tier role to test principal",
      "Attempt admin PUT with attacker AD object",
      "Confirm new admin can authenticate",
      "Remove injected admin",
    ],
    evidenceSummary:
      "The reader role successfully issued an administrators PUT and the injected AD principal authenticated as server admin. Escalation reproduced and reverted.",
    recommendedRemediation:
      "Separate read and administrator-write into distinct role definitions and require PIM activation for administrator assignment.",
  },
  {
    id: "117-coarse-scope-acl",
    title: "Coarse Scope Enables HMAC Key Persistence",
    provider: "GCP",
    service: "Cloud Storage API",
    method: "POST",
    path: "storage/v1/projects/{project}/hmacKeys",
    severity: "Medium",
    confidence: 0.49,
    status: "Needs Review",
    description:
      "Project-level storage admin can mint HMAC keys for any service account, creating a durable, hard-to-rotate persistence path.",
    requiredPermission: "storage.hmacKeys.create",
    sensitiveMutations: ["serviceAccountEmail"],
    verificationPlan: [
      "Grant storage admin to test principal",
      "Create HMAC key for a privileged SA",
      "Authenticate with the key against XML API",
      "Deactivate and delete the key",
    ],
    evidenceSummary:
      "HMAC key creation for a higher-privileged SA succeeded and authenticated via the S3-compatible endpoint. Awaiting review of how broadly storage admin is granted in production.",
    recommendedRemediation:
      "Restrict storage.hmacKeys.create to a dedicated role, alert on HMAC key creation, and enforce short key rotation windows.",
  },
];

export function computeStats(findings: Finding[]): OverviewStats {
  return findings.reduce<OverviewStats>(
    (acc, f) => {
      acc.total += 1;
      if (f.severity === "Critical") acc.critical += 1;
      if (f.severity === "High") acc.high += 1;
      if (f.severity === "Medium") acc.medium += 1;
      if (f.severity === "Low") acc.low += 1;
      if (f.status === "Verified") acc.verified += 1;
      if (f.status === "Needs Review") acc.needsReview += 1;
      if (f.status === "False Positive") acc.falsePositive += 1;
      return acc;
    },
    {
      total: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      verified: 0,
      needsReview: 0,
      falsePositive: 0,
    },
  );
}

export const MOCK_STATS = computeStats(MOCK_FINDINGS);

/** Hero radar blips. */
export const RADAR_POINTS = [
  { label: "IAM Boundary", state: "Verified", angle: 32, radius: 0.62 },
  { label: "Cloud SQL Patch", state: "Analyzing", angle: 122, radius: 0.78 },
  { label: "Storage Policy", state: "Needs Review", angle: 208, radius: 0.5 },
  { label: "Cross-API Chain", state: "Analyzing", angle: 300, radius: 0.7 },
] as const;

/** Top-of-page metric cards. */
export const TOP_METRICS = [
  { value: "1,248", label: "API findings parsed", accent: "from-brand-500 to-violet-500" },
  { value: "87%", label: "False positives filtered", accent: "from-cyan-400 to-brand-500" },
  { value: "42", label: "Verified risk paths", accent: "from-emerald-400 to-cyan-400" },
  { value: "5", label: "Cloud services supported", accent: "from-violet-500 to-fuchsia-500" },
] as const;

/** Stages streamed during the mock "AI verification" run. */
export const ANALYSIS_STAGES = [
  "Parsing risk JSON and normalizing findings…",
  "Generating verification plan…",
  "Checking IAM boundary and required permissions…",
  "Building safe PoC template…",
  "Simulating controlled mutation & before/after diff…",
  "Classifying evidence and scoring confidence…",
] as const;

/**
 * Best-effort, dependency-free parse of an uploaded findings file. Accepts a
 * raw array of findings, or a wrapper object with a `findings`/`results` array.
 */
export function parseFindingsFile(
  fileName: string,
  fileSize: number,
  text: string,
): ParsedUpload {
  const raw = JSON.parse(text);

  let list: unknown[] = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    const candidate = obj.findings ?? obj.results ?? obj.items ?? obj.data;
    if (Array.isArray(candidate)) list = candidate;
    else list = [raw]; // a single finding object
  }

  const sampleTitles = list
    .map((item) => {
      if (item && typeof item === "object") {
        const o = item as Record<string, unknown>;
        const t = o.title ?? o.name ?? o.finding_id ?? o.id;
        return typeof t === "string" ? t : undefined;
      }
      return undefined;
    })
    .filter((t): t is string => Boolean(t))
    .slice(0, 4);

  return {
    fileName,
    fileSize,
    findingCount: list.length,
    sampleTitles,
    raw,
  };
}
