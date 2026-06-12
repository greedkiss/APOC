import { UploadIcon, PlayIcon } from "./icons";

export default function FinalCTA() {
  return (
    <section className="container-page py-20 sm:py-28">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-16 text-center sm:px-12 sm:py-20">
        {/* gradient backdrop */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-600/30 via-violet-600/20 to-cyan-500/20" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-grid-faint [background-size:38px_38px] [mask-image:radial-gradient(60%_60%_at_50%_50%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-64 w-64 -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />

        <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Ready to Turn API Risk Reports Into Verified Evidence?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-300">
          Upload a report and watch uncertain findings become reproducible,
          audit-ready security evidence — in minutes.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href="#demo" className="btn-primary">
            <PlayIcon className="h-4 w-4" />
            Try Demo
          </a>
          <a href="#demo" className="btn-ghost">
            <UploadIcon className="h-4 w-4" />
            Upload JSON
          </a>
        </div>
      </div>
    </section>
  );
}
