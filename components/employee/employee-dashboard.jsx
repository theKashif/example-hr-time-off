"use client";

import { useId, useState } from "react";
import { ReconciliationBanner } from "@/components/shared/reconciliation-banner";
import { MetricCard } from "@/components/shared/metric-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ErrorPanel } from "@/components/shared/error-panel";
import { useAnniversaryMutation } from "@/lib/hooks/use-anniversary-mutation";
import { useBalanceQuery } from "@/lib/hooks/use-balance-query";
import { useCreateRequestMutation } from "@/lib/hooks/use-create-request-mutation";
import { useEmployeeRequestsQuery } from "@/lib/hooks/use-employee-requests-query";

function formatHours(hours) {
  return `${hours}h`;
}

export function EmployeeDashboard({ employee }) {
  const locationId = employee.locationIds[0];
  const mutationId = useId();
  const balanceQuery = useBalanceQuery(employee.id, locationId);
  const requestsQuery = useEmployeeRequestsQuery(employee.id);
  const createRequestMutation = useCreateRequestMutation();
  const anniversaryMutation = useAnniversaryMutation();
  const [reconciliationState, setReconciliationState] = useState(null);
  const [formState, setFormState] = useState({
    type: "vacation",
    hours: 8,
    startDate: "2026-07-15",
    endDate: "2026-07-15",
    reason: "",
  });

  const balance = balanceQuery.data?.data;
  const requests = requestsQuery.data?.data ?? [];
  const predictedBalance = balance
    ? Math.max(balance.availableHours - Number(formState.hours || 0), 0)
    : 0;

  let bannerState = reconciliationState;

  if (
    balance &&
    reconciliationState?.expectedAvailableHours !== undefined &&
    !createRequestMutation.isPending
  ) {
    if (balanceQuery.isFetching) {
      bannerState = {
        ...reconciliationState,
        tone: "info",
        title: "Pending verification",
        message:
          "The UI updated immediately and is now rechecking the external HCM balance.",
      };
    } else if (balance.availableHours === reconciliationState.expectedAvailableHours) {
      bannerState = {
        tone: "success",
        title: "Change verified with HCM",
        message: "The source-of-truth balance now matches the optimistic update.",
      };
    } else {
      bannerState = {
        tone: "warning",
        title: "We could not fully verify the optimistic change",
        message:
          "The latest balance from HCM differs from the predicted result. This can happen after a silent failure or concurrent update.",
      };
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (balance) {
      setReconciliationState({
        expectedAvailableHours: Math.max(
          balance.availableHours - Number(formState.hours),
          0
        ),
        tone: "info",
        title: "Pending verification",
        message:
          "The UI updated immediately and is now rechecking the external HCM balance.",
      });
    }

    createRequestMutation.mutate(
      {
        mutationId,
        employeeId: employee.id,
        locationId,
        ...formState,
        hours: Number(formState.hours),
      },
      {
        onError: (error) => {
          setReconciliationState({
            tone: "danger",
            title: "Request failed",
            message: error.message,
          });
        },
      }
    );
  }

  if (balanceQuery.isError) {
    return (
      <ErrorPanel
        title="Employee balance unavailable"
        message={balanceQuery.error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr_0.9fr]">
        <MetricCard
          label="Available"
          value={balance ? formatHours(balance.availableHours) : "--"}
          detail={`Location: ${locationId}`}
          accent="slate"
        />
        <MetricCard
          label="Pending"
          value={balance ? formatHours(balance.pendingHours) : "--"}
          detail="Hours currently held in pending approval"
          accent="amber"
        />
        <MetricCard
          label="Request Preview"
          value={balance ? formatHours(predictedBalance) : "--"}
          detail="Predicted post-submit available balance"
          accent="sky"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="rounded-[2rem] bg-white/85 p-6 shadow-sm ring-1 ring-black/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">Balance status</p>
              <h2 className="text-2xl font-semibold">{employee.name}</h2>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge tone={balanceQuery.isFetching ? "revalidating" : "fresh"}>
                {balanceQuery.isFetching ? "Revalidating" : "Fresh"}
              </StatusBadge>
              <button
                className="rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-amber-950"
                onClick={() =>
                  anniversaryMutation.mutate({
                    employeeId: employee.id,
                    locationId,
                  })
                }
                type="button"
              >
                Simulate Anniversary
              </button>
            </div>
          </div>

          <div className="mt-4">
            <ReconciliationBanner
              title={bannerState?.title}
              message={bannerState?.message}
              tone={bannerState?.tone}
              badge={
                createRequestMutation.isPending
                  ? "Optimistic"
                  : anniversaryMutation.isPending
                    ? "Syncing"
                    : null
              }
            />
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-medium text-slate-700">
                Request type
                <select
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  value={formState.type}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      type: event.target.value,
                    }))
                  }
                >
                  <option value="vacation">Vacation</option>
                  <option value="sick">Sick</option>
                  <option value="personal">Personal</option>
                </select>
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                Hours
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  min="1"
                  type="number"
                  value={formState.hours}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      hours: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                Start date
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  type="date"
                  value={formState.startDate}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      startDate: event.target.value,
                    }))
                  }
                />
              </label>
              <label className="space-y-2 text-sm font-medium text-slate-700">
                End date
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  type="date"
                  value={formState.endDate}
                  onChange={(event) =>
                    setFormState((current) => ({
                      ...current,
                      endDate: event.target.value,
                    }))
                  }
                />
              </label>
            </div>

            <label className="block space-y-2 text-sm font-medium text-slate-700">
              Reason
              <textarea
                className="min-h-28 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3"
                placeholder="Tell your manager what this time off is for"
                value={formState.reason}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    reason: event.target.value,
                  }))
                }
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-slate-100 px-4 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Optimistic preview
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  Submit now and the UI will immediately project your balance to{" "}
                  <strong>{formatHours(predictedBalance)}</strong>, then verify with HCM.
                </p>
              </div>
              <button
                className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                disabled={createRequestMutation.isPending || !formState.reason}
                type="submit"
              >
                {createRequestMutation.isPending ? "Submitting..." : "Submit Request"}
              </button>
            </div>
          </form>
        </div>

        <section className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-sm">
          <p className="text-xs uppercase tracking-[0.24em] text-sky-200">
            Request History
          </p>
          <div className="mt-4 space-y-3">
            {requestsQuery.isLoading ? (
              <p className="text-sm text-slate-300">Loading request history...</p>
            ) : null}
            {requests.map((request) => (
              <article
                className="rounded-3xl border border-white/10 bg-white/5 p-4"
                key={request.id}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{request.type}</p>
                    <p className="text-sm text-slate-300">
                      {request.startDate} to {request.endDate}
                    </p>
                  </div>
                  <StatusBadge
                    tone={
                      request.status === "approved"
                        ? "approved"
                        : request.status === "rejected"
                          ? "rejected"
                          : "pending"
                    }
                  >
                    {request.optimistic ? "Pending sync" : request.status.replace("_", " ")}
                  </StatusBadge>
                </div>
                <p className="mt-3 text-sm text-slate-300">
                  {request.hours}h · {request.reason}
                </p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </div>
  );
}
