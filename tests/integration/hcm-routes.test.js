import { GET as getBalanceRoute } from "@/app/api/hcm/balance/route";
import { GET as getBalancesRoute } from "@/app/api/hcm/balances/route";
import { POST as anniversaryRoute } from "@/app/api/hcm/anniversary/route";
import { POST as requestRoute } from "@/app/api/hcm/request/route";
import { resetStore } from "@/lib/mocks/hcmStore";

describe("mock HCM route handlers", () => {
  beforeEach(() => {
    resetStore();
  });

  test("GET /api/hcm/balance returns a snapshot", async () => {
    const response = await getBalanceRoute(
      new Request(
        "http://localhost:3000/api/hcm/balance?employeeId=emp_alex&locationId=loc_us_ny&forceDelayMs=0&instabilityRate=0&conflictRate=0"
      )
    );

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.employeeId).toBe("emp_alex");
  });

  test("GET /api/hcm/balances returns batch results", async () => {
    const response = await getBalancesRoute(
      new Request(
        "http://localhost:3000/api/hcm/balances?employeeId=emp_alex&locationId=loc_us_ny&employeeId=emp_alex&locationId=loc_us_ca&forceDelayMs=0&instabilityRate=0&conflictRate=0"
      )
    );

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data).toHaveLength(2);
  });

  test("POST /api/hcm/request creates a request", async () => {
    const response = await requestRoute(
      new Request("http://localhost:3000/api/hcm/request", {
        method: "POST",
        body: JSON.stringify({
          mutationId: "mut_route_1",
          employeeId: "emp_alex",
          locationId: "loc_us_ny",
          hours: 8,
          type: "vacation",
          startDate: "2026-07-10",
          endDate: "2026-07-10",
          reason: "Route test",
          simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
        }),
      })
    );

    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.data.requestId).toBeTruthy();
  });

  test("POST /api/hcm/anniversary applies a bonus", async () => {
    const response = await anniversaryRoute(
      new Request("http://localhost:3000/api/hcm/anniversary", {
        method: "POST",
        body: JSON.stringify({
          employeeId: "emp_jordan",
          locationId: "loc_us_ca",
          simulation: { forceDelayMs: 0, instabilityRate: 0, conflictRate: 0 },
        }),
      })
    );

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.data.bonusHoursApplied).toBe(12);
  });
});
