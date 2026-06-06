// @ts-check

import { createHcmError } from "@/lib/errors/hcmErrors";
import { createTimeOffRequest } from "@/lib/mocks/factories";
import { getBalanceKey, getStore } from "@/lib/mocks/hcmStore";
import { randomChance, randomInt } from "@/lib/utils/random";
import { nowIso, wait } from "@/lib/utils/time";

/**
 * @param {import('@/lib/hcm/types').SimulationOptions | undefined} simulation
 * @returns {Required<import('@/lib/hcm/types').SimulationOptions>}
 */
function resolveSimulation(simulation) {
  const store = getStore();

  return {
    conflictRate: simulation?.conflictRate ?? store.config.conflictRate,
    instabilityRate:
      simulation?.instabilityRate ?? store.config.instabilityRate,
    silentFailureRate:
      simulation?.silentFailureRate ?? store.config.silentFailureRate,
    minDelayMs: simulation?.minDelayMs ?? store.config.minDelayMs,
    maxDelayMs: simulation?.maxDelayMs ?? store.config.maxDelayMs,
    forceConflict: simulation?.forceConflict ?? false,
    forceInstability: simulation?.forceInstability ?? false,
    forceSilentFailure: simulation?.forceSilentFailure ?? false,
    forceDelayMs: simulation?.forceDelayMs ?? 0,
  };
}

/**
 * @param {import('@/lib/hcm/types').SimulationOptions | undefined} simulation
 */
async function simulateTransport(simulation) {
  const resolved = resolveSimulation(simulation);
  const delayMs =
    resolved.forceDelayMs ||
    randomInt(resolved.minDelayMs, resolved.maxDelayMs);

  await wait(delayMs);

  if (
    resolved.forceInstability ||
    randomChance(resolved.instabilityRate)
  ) {
    throw createHcmError({
      code: "TEMPORARY_NETWORK_INSTABILITY",
      message: "Temporary network instability while contacting mock HCM",
      status: 503,
    });
  }
}

/**
 * @param {string} employeeId
 * @param {string} locationId
 * @returns {{
 *   employee: import('@/lib/hcm/types').Employee,
 *   location: import('@/lib/hcm/types').Location,
 *   balance: import('@/lib/hcm/types').BalanceRecord
 * }}
 */
function validateEmployeeLocation(employeeId, locationId) {
  const store = getStore();
  const employee = store.employees.get(employeeId);
  const location = store.locations.get(locationId);

  if (!employee) {
    throw createHcmError({
      code: "EMPLOYEE_NOT_FOUND",
      message: `Employee "${employeeId}" was not found`,
      status: 404,
    });
  }

  if (!location) {
    throw createHcmError({
      code: "LOCATION_NOT_FOUND",
      message: `Location "${locationId}" was not found`,
      status: 404,
    });
  }

  if (!employee.locationIds.includes(locationId)) {
    throw createHcmError({
      code: "INVALID_EMPLOYEE_LOCATION",
      message: `Employee "${employeeId}" is not valid for location "${locationId}"`,
      status: 400,
      details: { employeeId, locationId },
    });
  }

  const balance = store.balances.get(getBalanceKey(employeeId, locationId));

  if (!balance) {
    throw createHcmError({
      code: "BALANCE_NOT_FOUND",
      message: `Balance record for "${employeeId}" in "${locationId}" was not found`,
      status: 404,
    });
  }

  return { employee, location, balance };
}

/**
 * @param {import('@/lib/hcm/types').BalanceRecord} balance
 * @returns {import('@/lib/hcm/types').BalanceRecord}
 */
function cloneBalance(balance) {
  return { ...balance };
}

/**
 * @param {import('@/lib/hcm/types').TimeOffRequest} request
 * @returns {import('@/lib/hcm/types').TimeOffRequest}
 */
function cloneRequest(request) {
  return { ...request };
}

/**
 * @param {import('@/lib/hcm/types').SimulationOptions | undefined} simulation
 * @param {import('@/lib/hcm/types').BalanceRecord} balance
 */
function maybeThrowConflict(simulation, balance) {
  const resolved = resolveSimulation(simulation);

  if (resolved.forceConflict || randomChance(resolved.conflictRate)) {
    throw createHcmError({
      code: "RANDOM_CONFLICT",
      message: "Mock HCM generated a conflict response",
      status: 409,
      details: {
        currentVersion: balance.version,
        authoritativeSnapshot: cloneBalance(balance),
      },
    });
  }
}

/**
 * @param {import('@/lib/hcm/types').SimulationOptions | undefined} simulation
 * @returns {boolean}
 */
function shouldSimulateSilentFailure(simulation) {
  const resolved = resolveSimulation(simulation);
  return (
    resolved.forceSilentFailure || randomChance(resolved.silentFailureRate)
  );
}

/**
 * @param {{
 *   employeeId: string,
 *   locationId: string,
 *   simulation?: import('@/lib/hcm/types').SimulationOptions
 * }} input
 */
export async function getBalance(input) {
  await simulateTransport(input.simulation);
  const { balance } = validateEmployeeLocation(input.employeeId, input.locationId);

  return {
    data: {
      employeeId: balance.employeeId,
      locationId: balance.locationId,
      availableHours: balance.availableHours,
      pendingHours: balance.pendingHours,
      version: balance.version,
      updatedAt: balance.updatedAt,
      readAt: nowIso(),
      source: "mock_hcm",
    },
  };
}

/**
 * @param {{
 *   items: { employeeId: string, locationId: string }[],
 *   simulation?: import('@/lib/hcm/types').SimulationOptions
 * }} input
 */
export async function getBalances(input) {
  await simulateTransport(input.simulation);

  const results = input.items.map((item) => {
    try {
      const { balance } = validateEmployeeLocation(item.employeeId, item.locationId);

      return {
        employeeId: item.employeeId,
        locationId: item.locationId,
        status: "ok",
        snapshot: {
          ...cloneBalance(balance),
          readAt: nowIso(),
          source: "mock_hcm",
        },
      };
    } catch (error) {
      const details = error instanceof Error ? error : new Error("Unknown error");

      if ("code" in details && "message" in details) {
        return {
          employeeId: item.employeeId,
          locationId: item.locationId,
          status: "error",
          error: {
            code: details.code,
            message: details.message,
          },
        };
      }

      return {
        employeeId: item.employeeId,
        locationId: item.locationId,
        status: "error",
        error: {
          code: "UNKNOWN_BATCH_ERROR",
          message: "Unknown batch error",
        },
      };
    }
  });

  return {
    data: results,
    meta: {
      count: results.length,
      readAt: nowIso(),
    },
  };
}

/**
 * @param {{
 *   mutationId: string,
 *   employeeId: string,
 *   locationId: string,
 *   hours: number,
 *   type: string,
 *   startDate: string,
 *   endDate: string,
 *   reason: string,
 *   simulation?: import('@/lib/hcm/types').SimulationOptions
 * }} input
 */
export async function createRequest(input) {
  await simulateTransport(input.simulation);
  const store = getStore();
  const { balance } = validateEmployeeLocation(input.employeeId, input.locationId);

  maybeThrowConflict(input.simulation, balance);

  if (input.hours > balance.availableHours) {
    throw createHcmError({
      code: "INSUFFICIENT_BALANCE",
      message: "Requested hours exceed the available balance",
      status: 422,
      details: {
        requestedHours: input.hours,
        availableHours: balance.availableHours,
      },
    });
  }

  const request = createTimeOffRequest({
    mutationId: input.mutationId,
    employeeId: input.employeeId,
    locationId: input.locationId,
    type: input.type,
    hours: input.hours,
    startDate: input.startDate,
    endDate: input.endDate,
    reason: input.reason,
  });

  if (!shouldSimulateSilentFailure(input.simulation)) {
    store.requests.set(request.id, request);
    store.balances.set(getBalanceKey(balance.employeeId, balance.locationId), {
      ...balance,
      availableHours: balance.availableHours - input.hours,
      pendingHours: balance.pendingHours + input.hours,
      version: balance.version + 1,
      updatedAt: nowIso(),
    });
  }

  return {
    data: {
      requestId: request.id,
      status: request.status,
      mutationState: "accepted_unreconciled",
      predictedBalance: {
        availableHours: Math.max(balance.availableHours - input.hours, 0),
      },
    },
  };
}

/**
 * @param {{
 *   requestId: string,
 *   managerId: string,
 *   simulation?: import('@/lib/hcm/types').SimulationOptions
 * }} input
 */
export async function approveRequest(input) {
  await simulateTransport(input.simulation);
  const store = getStore();
  const request = store.requests.get(input.requestId);

  if (!request) {
    throw createHcmError({
      code: "REQUEST_NOT_FOUND",
      message: `Request "${input.requestId}" was not found`,
      status: 404,
    });
  }

  const { balance } = validateEmployeeLocation(request.employeeId, request.locationId);
  maybeThrowConflict(input.simulation, balance);

  if (request.status !== "pending_approval") {
    throw createHcmError({
      code: "REQUEST_NOT_PENDING",
      message: `Request "${input.requestId}" is not pending approval`,
      status: 409,
    });
  }

  if (!shouldSimulateSilentFailure(input.simulation)) {
    store.requests.set(request.id, {
      ...request,
      status: "approved",
      managerId: input.managerId,
      updatedAt: nowIso(),
      version: request.version + 1,
    });
    store.balances.set(getBalanceKey(balance.employeeId, balance.locationId), {
      ...balance,
      pendingHours: Math.max(balance.pendingHours - request.hours, 0),
      version: balance.version + 1,
      updatedAt: nowIso(),
    });
  }

  return {
    data: {
      requestId: request.id,
      status: "approved",
      mutationState: "accepted_unreconciled",
    },
  };
}

/**
 * @param {{
 *   requestId: string,
 *   managerId: string,
 *   reason?: string,
 *   simulation?: import('@/lib/hcm/types').SimulationOptions
 * }} input
 */
export async function rejectRequest(input) {
  await simulateTransport(input.simulation);
  const store = getStore();
  const request = store.requests.get(input.requestId);

  if (!request) {
    throw createHcmError({
      code: "REQUEST_NOT_FOUND",
      message: `Request "${input.requestId}" was not found`,
      status: 404,
    });
  }

  const { balance } = validateEmployeeLocation(request.employeeId, request.locationId);
  maybeThrowConflict(input.simulation, balance);

  if (request.status !== "pending_approval") {
    throw createHcmError({
      code: "REQUEST_NOT_PENDING",
      message: `Request "${input.requestId}" is not pending rejection`,
      status: 409,
    });
  }

  if (!shouldSimulateSilentFailure(input.simulation)) {
    store.requests.set(request.id, {
      ...request,
      status: "rejected",
      managerId: input.managerId,
      resolutionReason: input.reason ?? "Rejected",
      updatedAt: nowIso(),
      version: request.version + 1,
    });
    store.balances.set(getBalanceKey(balance.employeeId, balance.locationId), {
      ...balance,
      availableHours: balance.availableHours + request.hours,
      pendingHours: Math.max(balance.pendingHours - request.hours, 0),
      version: balance.version + 1,
      updatedAt: nowIso(),
    });
  }

  return {
    data: {
      requestId: request.id,
      status: "rejected",
      mutationState: "accepted_unreconciled",
    },
  };
}

/**
 * @param {{
 *   employeeId: string,
 *   locationId: string,
 *   effectiveDate?: string,
 *   simulation?: import('@/lib/hcm/types').SimulationOptions
 * }} input
 */
export async function applyAnniversaryBonus(input) {
  await simulateTransport(input.simulation);
  const store = getStore();
  const { employee, location, balance } = validateEmployeeLocation(
    input.employeeId,
    input.locationId
  );

  if (!shouldSimulateSilentFailure(input.simulation)) {
    store.balances.set(getBalanceKey(balance.employeeId, balance.locationId), {
      ...balance,
      availableHours: balance.availableHours + location.bonusHours,
      version: balance.version + 1,
      updatedAt: nowIso(),
    });
  }

  return {
    data: {
      employeeId: employee.id,
      locationId: location.id,
      anniversaryDate: employee.anniversaryDate,
      effectiveDate: input.effectiveDate ?? nowIso().slice(0, 10),
      bonusHoursApplied: location.bonusHours,
      mutationState: "accepted_unreconciled",
    },
  };
}

/**
 * @param {{ employeeId: string }} input
 */
export async function getRequestsForEmployee(input) {
  const store = getStore();

  return {
    data: Array.from(store.requests.values())
      .filter((request) => request.employeeId === input.employeeId)
      .map(cloneRequest),
  };
}

/**
 * @param {{
 *   managerId?: string,
 *   employeeId?: string,
 *   status?: string
 * }} input
 */
export async function getRequests(input) {
  const store = getStore();
  const employees = store.employees;

  const filtered = Array.from(store.requests.values()).filter((request) => {
    if (input.employeeId && request.employeeId !== input.employeeId) {
      return false;
    }

    if (input.status && request.status !== input.status) {
      return false;
    }

    if (input.managerId) {
      const employee = employees.get(request.employeeId);
      return employee?.managerId === input.managerId;
    }

    return true;
  });

  return {
    data: filtered.map((request) => {
      const employee = employees.get(request.employeeId);

      return {
        ...cloneRequest(request),
        employeeName: employee?.name ?? request.employeeId,
        managerId: employee?.managerId ?? null,
      };
    }),
  };
}
