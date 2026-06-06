// @ts-check

import { nowIso } from "@/lib/utils/time";

let requestCounter = 1000;

/**
 * @param {Partial<import('@/lib/hcm/types').Employee>} [overrides]
 * @returns {import('@/lib/hcm/types').Employee}
 */
export function createEmployee(overrides = {}) {
  return {
    id: overrides.id ?? "emp_demo",
    name: overrides.name ?? "Demo Employee",
    managerId: overrides.managerId ?? "mgr_demo",
    locationIds: overrides.locationIds ?? ["loc_us_ny"],
    anniversaryDate: overrides.anniversaryDate ?? "2020-06-15",
  };
}

/**
 * @param {Partial<import('@/lib/hcm/types').Location>} [overrides]
 * @returns {import('@/lib/hcm/types').Location}
 */
export function createLocation(overrides = {}) {
  return {
    id: overrides.id ?? "loc_us_ny",
    name: overrides.name ?? "New York",
    bonusHours: overrides.bonusHours ?? 8,
    unit: overrides.unit ?? "hours",
  };
}

/**
 * @param {Partial<import('@/lib/hcm/types').BalanceRecord>} overrides
 * @returns {import('@/lib/hcm/types').BalanceRecord}
 */
export function createBalance(overrides) {
  return {
    employeeId: overrides.employeeId ?? "emp_demo",
    locationId: overrides.locationId ?? "loc_us_ny",
    availableHours: overrides.availableHours ?? 40,
    pendingHours: overrides.pendingHours ?? 0,
    version: overrides.version ?? 1,
    updatedAt: overrides.updatedAt ?? nowIso(),
  };
}

/**
 * @param {Partial<import('@/lib/hcm/types').TimeOffRequest>} overrides
 * @returns {import('@/lib/hcm/types').TimeOffRequest}
 */
export function createTimeOffRequest(overrides = {}) {
  const timestamp = nowIso();

  return {
    id: overrides.id ?? `req_${requestCounter++}`,
    mutationId: overrides.mutationId ?? `mut_${requestCounter}`,
    employeeId: overrides.employeeId ?? "emp_demo",
    locationId: overrides.locationId ?? "loc_us_ny",
    type: overrides.type ?? "vacation",
    hours: overrides.hours ?? 8,
    startDate: overrides.startDate ?? "2026-07-01",
    endDate: overrides.endDate ?? "2026-07-01",
    reason: overrides.reason ?? "Planned time off",
    status: overrides.status ?? "pending_approval",
    createdAt: overrides.createdAt ?? timestamp,
    updatedAt: overrides.updatedAt ?? timestamp,
    version: overrides.version ?? 1,
    managerId: overrides.managerId,
    resolutionReason: overrides.resolutionReason,
  };
}
