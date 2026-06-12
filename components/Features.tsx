import { SectionHeading } from "./ui";
import {
  FileIcon,
  BrainIcon,
  KeyIcon,
  FlaskIcon,
  DiffIcon,
  DocExportIcon,
} from "./icons";

const FEATURES = [
  {
    icon: FileIcon,
    title: "JSON Risk Parser",
    body: "Ingest reports from multiple scanners and normalize findings into a unified, queryable schema.",
  },
  {
    icon: BrainIcon,
    title: "AI Verification Planner",
    body: "Generate permission-aware, step-by-step reproduction plans tailored to each affected API.",
  },
  {
    icon: KeyIcon,
    title: "IAM Boundary Testing",
    body: "Probe whether a minimal permission can mutate sensitive fields it was never meant to touch.",
  },
  {
    icon: FlaskIcon,
    title: "Safe PoC Template Generation",
    body: "Spin up isolated test principals and resources with snapshots and guaranteed rollback.",
  },
  {
    icon: DiffIcon,
    title: "Before / After State Diff",
    body: "Capture configuration deltas and correlate them with audit logs to prove real impact.",
  },
  {
    icon: DocExportIcon,
    title: "Evidence Report Export",
    body: "Produce standardized, audit-ready evidence bundles for every verified or dismissed finding.",
  },
];

export default function Features() {
  return (
    <section id="features" className="container-page scroll-mt-20 py-20 sm:py-28">
      <SectionHeading
        eyebrow="Capabilities"
        title="Everything To Verify API Risk End-to-End"
        subtitle="A focused toolchain that takes you from raw findings to standardized, reproducible evidence."
      />

      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <article key={f.title} className="card card-hover group p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/15 to-cyan-500/15 text-brand-300 ring-1 ring-inset ring-white/10 transition-transform group-hover:scale-105">
              <f.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-white">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
