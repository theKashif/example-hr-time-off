// @ts-check

import {
  createBalance,
  createEmployee,
  createLocation,
  createTimeOffRequest,
} from "@/lib/mocks/factories";

/**
 * @returns {{
 *   employees: import('@/lib/hcm/types').Employee[],
 *   locations: import('@/lib/hcm/types').Location[],
 *   balances: import('@/lib/hcm/types').BalanceRecord[],
 *   requests: import('@/lib/hcm/types').TimeOffRequest[],
 *   config: {
 *     conflictRate: number,
 *     instabilityRate: number,
 *     silentFailureRate: number,
 *     minDelayMs: number,
 *     maxDelayMs: number
 *   }
 * }}
 */
export function createSeedData() {
  return {
    employees: [
      createEmployee({
        id: "emp_alex",
        name: "Alex Carter",
        managerId: "mgr_sam",
        locationIds: ["loc_us_ny"],
        anniversaryDate: "2021-06-15",
      }),
      createEmployee({
        id: "emp_jordan",
        name: "Jordan Lee",
        managerId: "mgr_sam",
        locationIds: ["loc_us_ca"],
        anniversaryDate: "2020-09-10",
      }),
      createEmployee({
        id: "emp_riley",
        name: "Riley Patel",
        managerId: "mgr_taylor",
        locationIds: ["loc_uk_ldn", "loc_us_ny"],
        anniversaryDate: "2019-03-20",
      }),
    ],
    locations: [
      createLocation({ id: "loc_us_ny", name: "New York", bonusHours: 8 }),
      createLocation({ id: "loc_us_ca", name: "California", bonusHours: 12 }),
      createLocation({ id: "loc_uk_ldn", name: "London", bonusHours: 16 }),
    ],
    balances: [
      createBalance({
        employeeId: "emp_alex",
        locationId: "loc_us_ny",
        availableHours: 64,
        pendingHours: 8,
        version: 4,
      }),
      createBalance({
        employeeId: "emp_jordan",
        locationId: "loc_us_ca",
        availableHours: 32,
        pendingHours: 0,
        version: 2,
      }),
      createBalance({
        employeeId: "emp_riley",
        locationId: "loc_uk_ldn",
        availableHours: 88,
        pendingHours: 8,
        version: 7,
      }),
      createBalance({
        employeeId: "emp_riley",
        locationId: "loc_us_ny",
        availableHours: 40,
        pendingHours: 0,
        version: 1,
      }),
    ],
    requests: [
      createTimeOffRequest({
        id: "req_existing_1",
        mutationId: "mut_existing_1",
        employeeId: "emp_alex",
        locationId: "loc_us_ny",
        hours: 8,
        startDate: "2026-06-20",
        endDate: "2026-06-20",
        reason: "Existing pending request",
      }),
    ],
    config: {
      conflictRate: 0.15,
      instabilityRate: 0.08,
      silentFailureRate: 0.05,
      minDelayMs: 100,
      maxDelayMs: 450,
    },
  };
}
