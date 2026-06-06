import { MetricCard } from "../../components/shared/metric-card";
import { ReconciliationBanner } from "../../components/shared/reconciliation-banner";
import { StatusBadge } from "../../components/shared/status-badge";
import { EmptyState } from "../../components/shared/empty-state";
import {
  employeeFixture,
  employeeStateFixtures,
} from "../fixtures/hcm-states";

function EmployeeStatePreview({ state }) {
  const balance = state.balance;
  const requests = state.requests;

  return (
    <div className="min-h-screen bg-[#fffef8] p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="grid gap-4 lg:grid-cols-3">
          <MetricCard
            label="Available"
            value={balance ? `${balance.availableHours}h` : "--"}
            detail={`Employee: ${employeeFixture.name}`}
            accent="slate"
          />
          <MetricCard
            label="Pending"
            value={balance ? `${balance.pendingHours}h` : "--"}
            detail="Pending approval hours"
            accent="amber"
          />
          <MetricCard
            label="Session State"
            value={state.isLoading ? "Loading" : "Active"}
            detail="Storybook state proof"
            accent="sky"
          />
        </div>

        <ReconciliationBanner
          title={state.banner?.title}
          message={state.banner?.message}
          tone={state.banner?.tone}
          badge={state.banner?.badge}
        />

        <section className="rounded-[2rem] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Employee view</p>
              <h2 className="text-2xl font-semibold">{employeeFixture.name}</h2>
            </div>
            <StatusBadge tone={state.isFetching ? "revalidating" : "fresh"}>
              {state.isLoading ? "Loading" : state.isFetching ? "Revalidating" : "Fresh"}
            </StatusBadge>
          </div>

          <div className="mt-6 rounded-3xl bg-slate-950 p-5 text-white">
            <p className="text-xs uppercase tracking-[0.22em] text-sky-200">
              Request history
            </p>
            <div className="mt-4 space-y-3">
              {state.isLoading ? (
                <p className="text-sm text-slate-300">Loading request history...</p>
              ) : null}
              {!state.isLoading && !requests.length ? (
                <EmptyState
                  title="No requests yet"
                  message="This story demonstrates the empty history state."
                />
              ) : null}
              {requests.map((request) => (
                <article
                  className="rounded-3xl border border-white/10 bg-white/5 p-4"
                  key={request.id}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{request.type}</p>
                      <p className="text-sm text-slate-300">
                        {request.startDate} to {request.endDate}
                      </p>
                    </div>
                    <StatusBadge
                      tone={
                        request.optimistic
                          ? "pending"
                          : request.status === "rejected"
                            ? "rejected"
                            : request.status === "approved"
                              ? "approved"
                              : "pending"
                      }
                    >
                      {request.optimistic ? "Pending sync" : request.status}
                    </StatusBadge>
                  </div>
                  <p className="mt-3 text-sm text-slate-300">{request.reason}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

const meta = {
  title: "Employee/State Matrix",
  component: EmployeeStatePreview,
};

export default meta;

export const Loading = {
  args: { state: employeeStateFixtures.loading },
};

export const Fresh = {
  args: { state: employeeStateFixtures.fresh },
};

export const OptimisticPending = {
  args: { state: employeeStateFixtures.optimisticPending },
};

export const OptimisticRolledBack = {
  args: { state: employeeStateFixtures.rolledBack },
};

export const HcmSilentlyWrong = {
  args: { state: employeeStateFixtures.silentlyWrong },
};

export const BalanceRefreshedMidSession = {
  args: { state: employeeStateFixtures.refreshedMidSession },
};
