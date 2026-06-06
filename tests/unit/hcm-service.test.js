import { resetStore } from "@/lib/mocks/hcmStore";
import {
  applyAnniversaryBonus,
  approveRequest,
  createRequest,
  getBalance,
  getBalances,
  rejectRequest,
} from "@/lib/mocks/hcmService";

describe("mock HCM service", () => {
  beforeEach(() => {
    resetStore();
  });

  test("returns a real-time balance snapshot", async () => {
    const result = await getBalance({
      employeeId: "emp_alex",
      locationId: "loc_us_ny",
      simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
    });

    expect(result.data.employeeId).toBe("emp_alex");
    expect(result.data.availableHours).toBe(64);
    expect(result.data.source).toBe("mock_hcm");
  });

  test("returns partial success for batch hydration", async () => {
    const result = await getBalances({
      items: [
        { employeeId: "emp_alex", locationId: "loc_us_ny" },
        { employeeId: "emp_alex", locationId: "loc_us_ca" },
      ],
      simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
    });

    expect(result.data[0].status).toBe("ok");
    expect(result.data[1].status).toBe("error");
  });

  test("throws on insufficient balance", async () => {
    await expect(
      createRequest({
        mutationId: "mut_big",
        employeeId: "emp_jordan",
        locationId: "loc_us_ca",
        hours: 80,
        type: "vacation",
        startDate: "2026-08-01",
        endDate: "2026-08-03",
        reason: "Too much time",
        simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
      })
    ).rejects.toMatchObject({
      code: "INSUFFICIENT_BALANCE",
      status: 422,
    });
  });

  test("simulates silent failure by returning success without persisting state", async () => {
    const result = await createRequest({
      mutationId: "mut_silent",
      employeeId: "emp_alex",
      locationId: "loc_us_ny",
      hours: 8,
      type: "vacation",
      startDate: "2026-08-10",
      endDate: "2026-08-10",
      reason: "Silent failure demo",
      simulation: {
        forceDelayMs: 0,
        forceSilentFailure: true,
        instabilityRate: 0,
        conflictRate: 0,
      },
    });

    const balance = await getBalance({
      employeeId: "emp_alex",
      locationId: "loc_us_ny",
      simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
    });

    expect(result.data.requestId).toBeTruthy();
    expect(balance.data.availableHours).toBe(64);
  });

  test("applies anniversary bonus", async () => {
    await applyAnniversaryBonus({
      employeeId: "emp_jordan",
      locationId: "loc_us_ca",
      simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
    });

    const balance = await getBalance({
      employeeId: "emp_jordan",
      locationId: "loc_us_ca",
      simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
    });

    expect(balance.data.availableHours).toBe(44);
  });

  test("approves and rejects pending requests", async () => {
    const created = await createRequest({
      mutationId: "mut_approve_later",
      employeeId: "emp_jordan",
      locationId: "loc_us_ca",
      hours: 8,
      type: "vacation",
      startDate: "2026-09-01",
      endDate: "2026-09-01",
      reason: "Needs approval",
      simulation: {
        forceDelayMs: 0,
        instabilityRate: 0,
        conflictRate: 0,
        silentFailureRate: 0,
      },
    });

    const approval = await approveRequest({
      requestId: created.data.requestId,
      managerId: "mgr_sam",
      simulation: {
        forceDelayMs: 0,
        instabilityRate: 0,
        conflictRate: 0,
        silentFailureRate: 0,
      },
    });

    expect(approval.data.status).toBe("approved");

    const second = await createRequest({
      mutationId: "mut_reject_later",
      employeeId: "emp_riley",
      locationId: "loc_us_ny",
      hours: 8,
      type: "vacation",
      startDate: "2026-09-04",
      endDate: "2026-09-04",
      reason: "May be rejected",
      simulation: {
        forceDelayMs: 0,
        instabilityRate: 0,
        conflictRate: 0,
        silentFailureRate: 0,
      },
    });

    const rejection = await rejectRequest({
      requestId: second.data.requestId,
      managerId: "mgr_taylor",
      reason: "Coverage gap",
      simulation: {
        forceDelayMs: 0,
        instabilityRate: 0,
        conflictRate: 0,
        silentFailureRate: 0,
      },
    });

    expect(rejection.data.status).toBe("rejected");
  });
});
