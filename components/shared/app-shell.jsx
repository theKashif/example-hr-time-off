import Link from "next/link";

export function AppShell({ title, eyebrow, children }) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.28),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(14,165,233,0.18),_transparent_26%),linear-gradient(180deg,_#fffdf7_0%,_#f8fafc_54%,_#eef2ff_100%)] text-slate-950">
      <header className="border-b border-black/5 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-700">
              ExampleHR Demo
            </p>
            <h1 className="text-xl font-semibold">{title}</h1>
            {eyebrow ? <p className="text-sm text-slate-600">{eyebrow}</p> : null}
          </div>
          <nav className="flex items-center gap-3 text-sm font-medium">
            <Link className="rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-black/5" href="/">
              Home
            </Link>
            <Link
              className="rounded-full bg-slate-950 px-4 py-2 text-white shadow-sm"
              href="/employee/emp_alex"
            >
              Employee Demo
            </Link>
            <Link
              className="rounded-full bg-amber-400 px-4 py-2 text-amber-950 shadow-sm"
              href="/manager/mgr_sam"
            >
              Manager Demo
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
