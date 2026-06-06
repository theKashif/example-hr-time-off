"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorPanel } from "@/components/shared/error-panel";
import { ReconciliationBanner } from "@/components/shared/reconciliation-banner";
import { StatusBadge } from "@/components/shared/status-badge";
import { useApproveRequestMutation } from "@/lib/hooks/use-approve-request-mutation";
import { usePendingRequestsQuery } from "@/lib/hooks/use-pending-requests-query";
import { useRejectRequestMutation } from "@/lib/hooks/use-reject-request-mutation";
import { useTeamBalancesQuery } from "@/lib/hooks/use-team-balances-query";

export function ManagerDashboard({ manager, employees }) {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [filter, setFilter] = useState("");
  const [feedback, setFeedback] = useState(null);
  const deferredFilter = useDeferredValue(filter);

  const visibleEmployees = useMemo(() => {
    const normalized = deferredFilter.trim().toLowerCase();
    if (!normalized) return employees;

    return employees.filter((employee) =>
      `${employee.name} ${employee.id}`.toLowerCase().includes(normalized)
    );
  }, [deferredFilter, employees]);

  const teamPairs = useMemo(
    () =>
      visibleEmployees.map((employee) => ({
        employeeId: employee.id,
        locationId: employee.locationIds[0],
      })),
    [visibleEmployees]
  );

  const balancesQuery = useTeamBalancesQuery(teamPairs);
  const approvalsQuery = usePendingRequestsQuery(manager.id);
  const approveMutation = useApproveRequestMutation();
  const rejectMutation = useRejectRequestMutation();

  const pendingRequests = approvalsQuery.data?.data ?? [];
  const rowResults = balancesQuery.data?.data ?? [];

  function handleDecision(action) {
    if (!selectedRequest) return;

    const mutation = action === "approve" ? approveMutation : rejectMutation;

    mutation.mutate(
      {
        requestId: selectedRequest.id,
        managerId: manager.id,
        employeeId: selectedRequest.employeeId,
        locationId: selectedRequest.locationId,
        teamPairs,
        reason: action === "reject" ? "Manager decision during review" : undefined,
      },
      {
        onSuccess: () => {
          setFeedback({
            tone: "success",
            title:
              action === "approve"
                ? "Approval sent for verification"
                : "Rejection sent for verification",
            message:
              "The queue updated optimistically and is now reconciling against HCM.",
          });
          setSelectedRequest(null);
        },
        onError: (error) => {
          setFeedback({
            tone: "danger",
            title: "Conflict or validation error",
            message: error.message,
          });
        },
      }
    );
  }

  if (balancesQuery.isError) {
    return (
      <ErrorPanel
        title="Manager hydration failed"
        message={balancesQuery.error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] bg-white/85 p-6 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
              Team Hydration
            </p>
            <h2 className="text-2xl font-semibold">{manager.name}</h2>
            <p className="text-sm text-slate-600">
              Batch loading {visibleEmployees.length} employee balance snapshots.
            </p>
          </div>
          <label className="block min-w-64">
            <span className="mb-2 block text-sm font-medium text-slate-600">
              Filter team
            </span>
            <input
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
              placeholder="Search by employee or id"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
            />
          </label>
        </div>

        <div className="mt-4">
          <ReconciliationBanner
            title={feedback?.title}
            message={feedback?.message}
            tone={feedback?.tone}
            badge={balancesQuery.isFetching ? "Refreshing" : null}
          />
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
              {rowResults.map((row) => (
                <tr className="align-top" key={`${row.employeeId}-${row.locationId}`}>
                  <td className="px-4 py-4">
                    <p className="font-semibold">
                      {employees.find((employee) => employee.id === row.employeeId)?.name ??
                        row.employeeId}
                    </p>
                    <p className="text-sm text-slate-500">{row.employeeId}</p>
                  </td>
                  <td className="px-4 py-4 text-sm text-slate-600">{row.locationId}</td>
                  <td className="px-4 py-4 font-semibold">
                    {row.status === "ok" ? `${row.snapshot.availableHours}h` : "--"}
                  </td>
                  <td className="px-4 py-4">
                    {row.status === "ok" ? `${row.snapshot.pendingHours}h` : "--"}
                  </td>
                  <td className="px-4 py-4">
                    {row.status === "ok" ? (
                      <StatusBadge tone={balancesQuery.isFetching ? "revalidating" : "fresh"}>
                        {balancesQuery.isFetching ? "Revalidating" : "Hydrated"}
                      </StatusBadge>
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

      <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-[2rem] bg-slate-950 p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-sky-200">
                Approval Queue
              </p>
              <h3 className="mt-2 text-2xl font-semibold">
                {pendingRequests.length} pending request
                {pendingRequests.length === 1 ? "" : "s"}
              </h3>
            </div>
            <StatusBadge tone="pending">Live queue</StatusBadge>
          </div>

          <div className="mt-5 space-y-3">
            {approvalsQuery.isLoading ? (
              <p className="text-sm text-slate-300">Loading pending approvals...</p>
            ) : null}
            {!approvalsQuery.isLoading && !pendingRequests.length ? (
              <EmptyState
                title="No pending approvals"
                message="The approval queue is currently clear."
              />
            ) : null}
            {pendingRequests.map((request) => (
              <button
                className={`w-full rounded-3xl border p-4 text-left transition ${
                  selectedRequest?.id === request.id
                    ? "border-amber-300 bg-amber-300/15"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
                key={request.id}
                onClick={() => setSelectedRequest(request)}
                type="button"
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
              </button>
            ))}
          </div>
        </div>

        <section className="rounded-[2rem] bg-white/85 p-6 shadow-sm ring-1 ring-black/5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-700">
            Conflict-aware action panel
          </p>
          {selectedRequest ? (
            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-2xl font-semibold">{selectedRequest.employeeName}</h3>
                <p className="text-sm text-slate-600">
                  This decision updates the UI immediately, then verifies against the
                  HCM source of truth.
                </p>
              </div>

              <dl className="grid gap-3 rounded-3xl bg-slate-100 p-4 text-sm text-slate-700">
                <div className="flex justify-between gap-3">
                  <dt>Request ID</dt>
                  <dd className="font-semibold">{selectedRequest.id}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Hours</dt>
                  <dd className="font-semibold">{selectedRequest.hours}h</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt>Location</dt>
                  <dd className="font-semibold">{selectedRequest.locationId}</dd>
                </div>
              </dl>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  className="rounded-full bg-emerald-500 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                  onClick={() => handleDecision("approve")}
                  type="button"
                >
                  {approveMutation.isPending ? "Approving..." : "Approve"}
                </button>
                <button
                  className="rounded-full bg-rose-500 px-5 py-3 font-semibold text-white disabled:opacity-50"
                  disabled={approveMutation.isPending || rejectMutation.isPending}
                  onClick={() => handleDecision("reject")}
                  type="button"
                >
                  {rejectMutation.isPending ? "Rejecting..." : "Reject"}
                </button>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Select a pending request"
              message="Choose a request from the queue to review, approve, or reject."
            />
          )}
        </section>
      </section>
    </div>
  );
}
