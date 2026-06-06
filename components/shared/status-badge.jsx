"use client";

const toneClasses = {
  fresh: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  revalidating: "bg-amber-100 text-amber-800 ring-amber-200",
  stale: "bg-orange-100 text-orange-900 ring-orange-200",
  conflicted: "bg-rose-100 text-rose-900 ring-rose-200",
  pending: "bg-sky-100 text-sky-800 ring-sky-200",
  approved: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  rejected: "bg-zinc-200 text-zinc-800 ring-zinc-300",
};

export function StatusBadge({ tone = "fresh", children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${toneClasses[tone] ?? toneClasses.fresh}`}
    >
      {children}
    </span>
  );
}
