import { SectionHeading } from "./ui";
import { UploadIcon, BrainIcon, FlaskIcon, ScaleIcon, ArrowRightIcon } from "./icons";

const STEPS = [
  {
    icon: UploadIcon,
    step: "01",
    title: "Upload Risk JSON",
    body: "Drop a report from any scanner. Findings are normalized into a common schema across GCP, AWS, and Azure.",
  },
  {
    icon: BrainIcon,
    step: "02",
    title: "AI Builds Verification Plan",
    body: "The model maps each finding to required permissions, sensitive mutations, and a step-by-step reproduction plan.",
  },
  {
    icon: FlaskIcon,
    step: "03",
    title: "Controlled PoC Execution",
    body: "Plans run against isolated test principals with snapshots and automatic rollback — no production blast radius.",
  },
  {
    icon: ScaleIcon,
    step: "04",
    title: "Evidence-Based Classification",
    body: "Before/after diffs and audit logs decide: Verified, Design Risk, Needs Review, or False Positive.",
  },
];

export default function Solution() {
  return (
    <section id="workflow" className="relative scroll-mt-20 py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint [background-size:42px_42px] [mask-image:radial-gradient(60%_50%_at_50%_50%,black,transparent)]" />

      <div className="container-page">
        <SectionHeading
          eyebrow="The Workflow"
          title="From Risk JSON To Reproducible Evidence"
          subtitle="Four stages turn an uncertain finding into a defensible, audit-ready verdict."
        />

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <div key={s.step} className="relative">
              <div className="card card-hover h-full p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/20 to-violet-500/20 text-brand-300 ring-1 ring-inset ring-white/10">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-2xl font-bold text-white/10">
                    {s.step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {s.body}
                </p>
              </div>

              {/* connector arrow (desktop) */}
              {i < STEPS.length - 1 && (
                <span className="absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 text-brand-500/50 lg:block">
                  <ArrowRightIcon className="h-5 w-5" />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
