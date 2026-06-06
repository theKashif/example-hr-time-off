// @ts-check

import { createSeedData } from "@/lib/mocks/seed";

const seed = createSeedData();

/**
 * @returns {import('@/lib/hcm/types').Employee[]}
 */
export function getDemoEmployees() {
  return seed.employees.map((employee) => ({ ...employee }));
}

/**
 * @returns {{ id: string, name: string, employeeIds: string[] }[]}
 */
export function getDemoManagers() {
  const grouped = new Map();

  for (const employee of seed.employees) {
    const current = grouped.get(employee.managerId) ?? {
      id: employee.managerId,
      name: employee.managerId
        .replace("mgr_", "")
        .replace(/(^\w)/, (match) => match.toUpperCase()),
      employeeIds: [],
    };

    current.employeeIds.push(employee.id);
    grouped.set(employee.managerId, current);
  }

  return Array.from(grouped.values());
}

/**
 * @param {string} employeeId
 */
export function getDemoEmployeeById(employeeId) {
  return getDemoEmployees().find((employee) => employee.id === employeeId) ?? null;
}

/**
 * @param {string} managerId
 */
export function getDemoManagerById(managerId) {
  return getDemoManagers().find((manager) => manager.id === managerId) ?? null;
}
