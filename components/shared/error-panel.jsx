"use client";

export function ErrorPanel({ title = "Something went wrong", message, action }) {
  return (
    <section className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-rose-950 shadow-sm">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm opacity-80">{message}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </section>
  );
}
