import Link from "next/link";
import { getDemoEmployees, getDemoManagers } from "@/lib/demo/directory";

export default function HomePage() {
  const employees = getDemoEmployees();
  const managers = getDemoManagers();

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.30),_transparent_28%),radial-gradient(circle_at_80%_20%,_rgba(14,165,233,0.22),_transparent_26%),linear-gradient(180deg,_#fffef8_0%,_#f8fafc_55%,_#ecfeff_100%)] px-6 py-10 text-slate-950">
      <section className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-700">
            ExampleHR Time-Off
          </p>
          <h1 className="mt-4 text-5xl font-semibold tracking-tight">
            Instant UI. Honest balances. Real reconciliation.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-600">
            This demo implements the TRD flow: employees submit requests with
            optimistic feedback, managers review batched team balances, and every
            interaction reconciles back to the external HCM source of truth.
          </p>
        </div>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[2.25rem] bg-slate-950 p-8 text-white shadow-xl">
            <p className="text-xs uppercase tracking-[0.28em] text-sky-200">
              Demo flows
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {employees.map((employee) => (
                <Link
                  className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
                  href={`/employee/${employee.id}`}
                  key={employee.id}
                >
                  <p className="text-lg font-semibold">{employee.name}</p>
                  <p className="mt-1 text-sm text-slate-300">{employee.id}</p>
                  <p className="mt-3 text-sm text-slate-300">
                    Open employee dashboard for {employee.locationIds[0]}.
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {managers.map((manager) => (
              <Link
                className="block rounded-[2rem] bg-white/85 p-6 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5"
                href={`/manager/${manager.id}`}
                key={manager.id}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
                  Manager view
                </p>
                <h2 className="mt-2 text-2xl font-semibold">{manager.name}</h2>
                <p className="mt-2 text-sm text-slate-600">
                  Review {manager.employeeIds.length} direct report
                  {manager.employeeIds.length === 1 ? "" : "s"} with batch balance
                  hydration and optimistic approval actions.
                </p>
              </Link>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}
