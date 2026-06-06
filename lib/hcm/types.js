// @ts-check

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   managerId: string,
 *   locationIds: string[],
 *   anniversaryDate: string
 * }} Employee
 */

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   bonusHours: number,
 *   unit: string
 * }} Location
 */

/**
 * @typedef {{
 *   employeeId: string,
 *   locationId: string,
 *   availableHours: number,
 *   pendingHours: number,
 *   version: number,
 *   updatedAt: string
 * }} BalanceRecord
 */

/**
 * @typedef {"pending_approval" | "approved" | "rejected"} RequestStatus
 */

/**
 * @typedef {{
 *   id: string,
 *   mutationId: string,
 *   employeeId: string,
 *   locationId: string,
 *   type: string,
 *   hours: number,
 *   startDate: string,
 *   endDate: string,
 *   reason: string,
 *   status: RequestStatus,
 *   createdAt: string,
 *   updatedAt: string,
 *   version: number,
 *   managerId?: string,
 *   resolutionReason?: string
 * }} TimeOffRequest
 */

/**
 * @typedef {{
 *   conflictRate?: number,
 *   instabilityRate?: number,
 *   silentFailureRate?: number,
 *   minDelayMs?: number,
 *   maxDelayMs?: number,
 *   forceConflict?: boolean,
 *   forceInstability?: boolean,
 *   forceSilentFailure?: boolean,
 *   forceDelayMs?: number
 * }} SimulationOptions
 */

export {};
