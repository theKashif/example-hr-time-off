/**
 * Shared query key helpers for future UI work.
 */
export const queryKeys = {
  balance: (employeeId, locationId) => ["balance", employeeId, locationId],
  balances: (pairs) => ["balances", pairs],
  requests: (employeeId) => ["requests", employeeId],
  approvals: (managerId) => ["approvals", managerId],
};
