import { SectionHeading } from "./ui";
import { NoiseIcon, RepeatIcon, ScaleIcon } from "./icons";

const PAINS = [
  {
    icon: NoiseIcon,
    title: "Static Reports Are Noisy",
    body: "JSON risk reports mix genuine vulnerabilities, intentional design trade-offs, and outright false positives — with no signal for which is which.",
    accent: "text-rose-300",
    ring: "ring-rose-500/20",
    glow: "from-rose-500/20",
  },
  {
    icon: RepeatIcon,
    title: "PoC Generation Is Repetitive",
    body: "Every API needs the same scaffolding: permission setup, request construction, state assertions, and a safe rollback path — written by hand, again and again.",
    accent: "text-orange-300",
    ring: "ring-orange-500/20",
    glow: "from-orange-500/20",
  },
  {
    icon: ScaleIcon,
    title: "Evidence Is Hard To Standardize",
    body: "An HTTP status code proves nothing on its own. Real evidence needs before/after diffs, audit-log correlation, and a least-privilege reproduction.",
    accent: "text-amber-200",
    ring: "ring-amber-400/20",
    glow: "from-amber-400/20",
  },
];

export default function PainPoints() {
  return (
    <section className="container-page py-20 sm:py-28">
      <SectionHeading
        eyebrow="The Problem"
        title="Stop Guessing Whether Cloud API Findings Are Real"
        subtitle="Security teams drown in API risk reports they can't quickly trust. The cost isn't just noise — it's missed real risks and wasted verification effort."
      />

      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {PAINS.map((p) => (
          <article key={p.title} className="card card-hover relative overflow-hidden p-6">
            <div
              className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br ${p.glow} to-transparent opacity-60 blur-2xl`}
            />
            <span
              className={`flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 ring-1 ring-inset ${p.ring} ${p.accent}`}
            >
              <p.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold text-white">{p.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
