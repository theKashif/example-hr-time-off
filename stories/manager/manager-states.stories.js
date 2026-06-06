import { EmptyState } from "../../components/shared/empty-state";
import { ReconciliationBanner } from "../../components/shared/reconciliation-banner";
import { StatusBadge } from "../../components/shared/status-badge";
import { managerStateFixtures } from "../fixtures/hcm-states";

function ManagerStatePreview({ state }) {
  return (
    <div className="min-h-screen bg-[#fffef8] p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <ReconciliationBanner
          title={state.feedback?.title}
          message={state.feedback?.message}
          tone={state.feedback?.tone}
        />

        <section className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-amber-700">
                Team hydration
              </p>
              <h2 className="text-2xl font-semibold">Manager state preview</h2>
            </div>
            <StatusBadge tone={state.isLoading ? "revalidating" : "fresh"}>
              {state.isLoading ? "Loading" : "Hydrated"}
            </StatusBadge>
          </div>

          <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 bg-white text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.2em] text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Available</th>
                  <th className="px-4 py-3">Pending</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.rows.map((row) => (
                  <tr key={`${row.employeeId}-${row.locationId}`}>
                    <td className="px-4 py-4 font-semibold">{row.employeeName}</td>
                    <td className="px-4 py-4 text-sm text-slate-600">{row.locationId}</td>
                    <td className="px-4 py-4">
                      {row.status === "ok" ? `${row.snapshot.availableHours}h` : "--"}
                    </td>
                    <td className="px-4 py-4">
                      {row.status === "ok" ? `${row.snapshot.pendingHours}h` : "--"}
                    </td>
                    <td className="px-4 py-4">
                      {row.status === "ok" ? (
                        <StatusBadge tone="fresh">Hydrated</StatusBadge>
                      ) : (
                        <StatusBadge tone="conflicted">{row.error.message}</StatusBadge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-sm">
          <p className="text-xs uppercase tracking-[0.22em] text-sky-200">Approval queue</p>
          <div className="mt-4 space-y-3">
            {state.isLoading ? (
              <p className="text-sm text-slate-300">Loading pending approvals...</p>
            ) : null}
            {!state.isLoading && !state.requests.length ? (
              <EmptyState
                title="No pending approvals"
                message="This story demonstrates the empty manager queue."
              />
            ) : null}
            {state.requests.map((request) => (
              <article
                className="rounded-3xl border border-white/10 bg-white/5 p-4"
                key={request.id}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{request.employeeName}</p>
                    <p className="text-sm text-slate-300">
                      {request.hours}h · {request.startDate} to {request.endDate}
                    </p>
                  </div>
                  <StatusBadge tone="pending">{request.status}</StatusBadge>
                </div>
                <p className="mt-2 text-sm text-slate-300">{request.reason}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

const meta = {
  title: "Manager/State Matrix",
  component: ManagerStatePreview,
};

export default meta;

export const Loading = {
  args: { state: managerStateFixtures.loading },
};

export const FullyHydrated = {
  args: { state: managerStateFixtures.hydrated },
};

export const PartialHydrationFailure = {
  args: { state: managerStateFixtures.partialFailure },
};

export const ApprovalConflict = {
  args: { state: managerStateFixtures.approvalConflict },
};
