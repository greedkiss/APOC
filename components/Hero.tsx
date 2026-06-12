import RiskRadar from "./RiskRadar";
import { UploadIcon, PlayIcon, SparkIcon } from "./icons";

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24">
      {/* faint grid */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint [background-size:42px_42px] [mask-image:radial-gradient(70%_60%_at_50%_0%,black,transparent)]" />

      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* Copy */}
        <div className="animate-fade-up">
          <span className="eyebrow">
            <SparkIcon className="h-3.5 w-3.5 text-cyan-300" />
            AI-Assisted Cloud API Verification
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
            Verify Cloud API Risks{" "}
            <span className="text-gradient">Before They Become Incidents</span>
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-400">
            Upload API risk reports, let AI generate verification plans, and turn
            uncertain findings into reproducible security evidence.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#demo" className="btn-primary">
              <UploadIcon className="h-4 w-4" />
              Upload JSON
            </a>
            <a href="#demo" className="btn-ghost">
              <PlayIcon className="h-4 w-4" />
              View Demo
            </a>
          </div>

          {/* trust row */}
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Controlled, isolated PoC execution
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              Before / after audit evidence
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              GCP · AWS · Azure
            </span>
          </div>
        </div>

        {/* Radar visual */}
        <RiskRadar />
      </div>
    </section>
  );
}
