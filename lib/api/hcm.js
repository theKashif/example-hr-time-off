// @ts-check

import { createHcmError } from "@/lib/errors/hcmErrors";

/**
 * @template T
 * @param {string} url
 * @param {RequestInit} [options]
 * @returns {Promise<T>}
 */
async function requestJson(url, options) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = await response.json();

  if (!response.ok) {
    throw createHcmError({
      code: payload?.error?.code ?? "REQUEST_FAILED",
      message: payload?.error?.message ?? "Mock HCM request failed",
      status: response.status,
      details: payload?.error?.details ?? {},
    });
  }

  return payload;
}

/**
 * @param {string} employeeId
 * @param {string} locationId
 */
export function fetchBalance(employeeId, locationId) {
  return requestJson(
    `/api/hcm/balance?employeeId=${encodeURIComponent(employeeId)}&locationId=${encodeURIComponent(locationId)}`
  );
}

/**
 * @param {{ employeeId: string, locationId: string }[]} items
 */
export function fetchBalances(items) {
  return requestJson(
    `/api/hcm/balances?pairs=${encodeURIComponent(JSON.stringify(items))}`
  );
}

/**
 * @param {string} employeeId
 */
export function fetchEmployeeRequests(employeeId) {
  return requestJson(
    `/api/hcm/request?employeeId=${encodeURIComponent(employeeId)}`
  );
}

/**
 * @param {string} managerId
 */
export function fetchPendingApprovals(managerId) {
  return requestJson(
    `/api/hcm/request?managerId=${encodeURIComponent(managerId)}&status=pending_approval`
  );
}

/**
 * @param {Record<string, unknown>} body
 */
export function createTimeOffRequest(body) {
  return requestJson("/api/hcm/request", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * @param {Record<string, unknown>} body
 */
export function approveTimeOffRequest(body) {
  return requestJson("/api/hcm/approve", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * @param {Record<string, unknown>} body
 */
export function rejectTimeOffRequest(body) {
  return requestJson("/api/hcm/reject", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * @param {Record<string, unknown>} body
 */
export function simulateAnniversary(body) {
  return requestJson("/api/hcm/anniversary", {
    method: "POST",
    body: JSON.stringify(body),
  });
}
