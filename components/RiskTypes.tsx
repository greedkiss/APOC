import { SectionHeading, SeverityBadge, StatusBadge } from "./ui";

const CLASSIFICATIONS: {
  status: "Verified" | "Design Risk" | "Needs Review" | "False Positive";
  body: string;
}[] = [
  {
    status: "Verified",
    body: "Reproduced in an isolated environment with before/after evidence and audit-log correlation. Real and actionable.",
  },
  {
    status: "Design Risk",
    body: "Behaves as documented, but the design weakens a security boundary. A policy or architecture decision, not a bug.",
  },
  {
    status: "Needs Review",
    body: "Partially reproduced or blocked by an environment-specific control. A human should confirm production exposure.",
  },
  {
    status: "False Positive",
    body: "The finding's premise doesn't match the actual API or is gated by an existing control. Safe to suppress.",
  },
];

const SEVERITIES: ("Critical" | "High" | "Medium" | "Low")[] = [
  "Critical",
  "High",
  "Medium",
  "Low",
];

export default function RiskTypes() {
  return (
    <section id="risk-types" className="container-page scroll-mt-20 py-20 sm:py-28">
      <SectionHeading
        eyebrow="Risk Types"
        title="A Classification Built For Decisions, Not Just Alerts"
        subtitle="Every finding lands in one of four evidence-backed states and a calibrated severity — so triage stops being guesswork."
      />

      <div className="mt-12 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        {/* status classifications */}
        <div className="grid gap-4 sm:grid-cols-2">
          {CLASSIFICATIONS.map((c) => (
            <article key={c.status} className="card card-hover p-5">
              <StatusBadge status={c.status} />
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {c.body}
              </p>
            </article>
          ))}
        </div>

        {/* severity legend */}
        <div className="card p-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Severity Scale
          </h3>
          <ul className="mt-4 flex flex-col gap-3">
            {SEVERITIES.map((s) => (
              <li
                key={s}
                className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2.5"
              >
                <SeverityBadge severity={s} />
                <span className="font-mono text-xs text-slate-500">
                  {s === "Critical"
                    ? "boundary bypass"
                    : s === "High"
                      ? "privilege escalation"
                      : s === "Medium"
                        ? "exposure increase"
                        : "informational"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            Severity is paired with an AI confidence score, so low-confidence
            criticals get routed to review rather than auto-escalated.
          </p>
        </div>
      </div>
    </section>
  );
}
