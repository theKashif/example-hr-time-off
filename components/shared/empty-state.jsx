"use client";

export function EmptyState({ title, message }) {
  return (
    <section className="rounded-[2rem] border border-dashed border-slate-300 bg-white/75 p-8 text-center shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
    </section>
  );
}
