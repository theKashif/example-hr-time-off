"use client";

export function MetricCard({ label, value, detail, accent = "slate" }) {
  const accents = {
    slate: "from-slate-900 to-slate-700 text-white",
    amber: "from-amber-400 to-orange-400 text-amber-950",
    sky: "from-sky-400 to-cyan-300 text-sky-950",
  };

  return (
    <article
      className={`rounded-[2rem] bg-gradient-to-br p-5 shadow-sm ${accents[accent] ?? accents.slate}`}
    >
      <p className="text-xs uppercase tracking-[0.22em] opacity-70">{label}</p>
      <p className="mt-4 text-4xl font-semibold">{value}</p>
      {detail ? <p className="mt-2 text-sm opacity-80">{detail}</p> : null}
    </article>
  );
}
