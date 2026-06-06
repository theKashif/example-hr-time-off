// @ts-check

import { createSeedData } from "@/lib/mocks/seed";

/**
 * @typedef {{
 *   employees: Map<string, import('@/lib/hcm/types').Employee>,
 *   locations: Map<string, import('@/lib/hcm/types').Location>,
 *   balances: Map<string, import('@/lib/hcm/types').BalanceRecord>,
 *   requests: Map<string, import('@/lib/hcm/types').TimeOffRequest>,
 *   config: {
 *     conflictRate: number,
 *     instabilityRate: number,
 *     silentFailureRate: number,
 *     minDelayMs: number,
 *     maxDelayMs: number
 *   }
 * }} HcmStore
 */

/**
 * @param {string} employeeId
 * @param {string} locationId
 * @returns {string}
 */
export function getBalanceKey(employeeId, locationId) {
  return `${employeeId}::${locationId}`;
}

/**
 * @returns {HcmStore}
 */
function createStore() {
  const seed = createSeedData();

  return {
    employees: new Map(seed.employees.map((item) => [item.id, item])),
    locations: new Map(seed.locations.map((item) => [item.id, item])),
    balances: new Map(
      seed.balances.map((item) => [
        getBalanceKey(item.employeeId, item.locationId),
        item,
      ])
    ),
    requests: new Map(seed.requests.map((item) => [item.id, item])),
    config: { ...seed.config },
  };
}

let store = createStore();

/**
 * @returns {HcmStore}
 */
export function getStore() {
  return store;
}

export function resetStore() {
  store = createStore();
}
