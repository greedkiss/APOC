import { RadarIcon } from "./icons";

const COLUMNS = [
  {
    title: "Product",
    links: ["Features", "Workflow", "Risk Types", "Demo"],
  },
  {
    title: "Resources",
    links: ["Documentation", "API Schema", "Evidence Format", "Changelog"],
  },
  {
    title: "Company",
    links: ["About", "Security", "Privacy", "Contact"],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_2fr]">
          {/* brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white">
                <RadarIcon className="h-5 w-5" />
              </span>
              <span className="text-[15px] font-semibold text-white">
                API PoC Lab
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Turn cloud API risk reports into reproducible, evidence-based
              security verdicts. Built for teams that need to know what&apos;s
              real.
            </p>
          </div>

          {/* link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold text-white">{col.title}</h4>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="text-sm text-slate-400 transition-colors hover:text-white"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-slate-500">
            © 2026 API PoC Lab. Demo interface — mock data, no live backend.
          </p>
          <div className="flex items-center gap-5 text-xs text-slate-500">
            <a href="#" className="hover:text-slate-300">
              Terms
            </a>
            <a href="#" className="hover:text-slate-300">
              Privacy
            </a>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
