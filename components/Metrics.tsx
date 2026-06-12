import { TOP_METRICS } from "@/lib/mock";

export default function Metrics() {
  return (
    <section className="container-page -mt-2 pb-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {TOP_METRICS.map((m) => (
          <div
            key={m.label}
            className="card card-hover relative overflow-hidden p-5"
          >
            <div
              className={`absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gradient-to-br ${m.accent} opacity-20 blur-2xl`}
            />
            <div
              className={`bg-gradient-to-r ${m.accent} bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl`}
            >
              {m.value}
            </div>
            <p className="mt-1.5 text-sm text-slate-400">{m.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
