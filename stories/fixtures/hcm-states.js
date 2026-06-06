export const employeeFixture = {
  id: "emp_alex",
  name: "Alex Carter",
  managerId: "mgr_sam",
  locationIds: ["loc_us_ny"],
  anniversaryDate: "2021-06-15",
};

export const managerFixture = {
  id: "mgr_sam",
  name: "Sam",
  employeeIds: ["emp_alex", "emp_jordan"],
};

export const employeeStateFixtures = {
  loading: {
    balance: null,
    requests: [],
    isLoading: true,
    isFetching: false,
    banner: null,
  },
  fresh: {
    balance: { availableHours: 64, pendingHours: 8 },
    requests: [
      {
        id: "req_1",
        type: "vacation",
        startDate: "2026-06-20",
        endDate: "2026-06-20",
        hours: 8,
        reason: "Existing pending request",
        status: "pending_approval",
      },
    ],
    isLoading: false,
    isFetching: false,
    banner: null,
  },
  optimisticPending: {
    balance: { availableHours: 56, pendingHours: 16 },
    requests: [
      {
        id: "optimistic_1",
        type: "vacation",
        startDate: "2026-07-15",
        endDate: "2026-07-15",
        hours: 8,
        reason: "Family trip",
        status: "pending_approval",
        optimistic: true,
      },
    ],
    isLoading: false,
    isFetching: true,
    banner: {
      tone: "info",
      title: "Pending verification",
      message: "The UI updated immediately and is now rechecking the external HCM balance.",
      badge: "Optimistic",
    },
  },
  rolledBack: {
    balance: { availableHours: 64, pendingHours: 8 },
    requests: [],
    isLoading: false,
    isFetching: false,
    banner: {
      tone: "danger",
      title: "Request failed",
      message: "Requested hours exceed the available balance.",
      badge: "Rejected",
    },
  },
  silentlyWrong: {
    balance: { availableHours: 64, pendingHours: 8 },
    requests: [
      {
        id: "req_shadow",
        type: "vacation",
        startDate: "2026-07-15",
        endDate: "2026-07-15",
        hours: 8,
        reason: "Family trip",
        status: "pending_approval",
      },
    ],
    isLoading: false,
    isFetching: false,
    banner: {
      tone: "warning",
      title: "We could not fully verify the optimistic change",
      message: "The latest balance from HCM differs from the predicted result.",
      badge: "Review",
    },
  },
  refreshedMidSession: {
    balance: { availableHours: 72, pendingHours: 8 },
    requests: [],
    isLoading: false,
    isFetching: false,
    banner: {
      tone: "success",
      title: "Balance refreshed mid-session",
      message: "An anniversary bonus was applied while the page was open.",
      badge: "Updated",
    },
  },
};

export const managerStateFixtures = {
  loading: {
    rows: [],
    requests: [],
    feedback: null,
    isLoading: true,
  },
  hydrated: {
    rows: [
      {
        employeeId: "emp_alex",
        employeeName: "Alex Carter",
        locationId: "loc_us_ny",
        status: "ok",
        snapshot: { availableHours: 64, pendingHours: 8 },
      },
      {
        employeeId: "emp_jordan",
        employeeName: "Jordan Lee",
        locationId: "loc_us_ca",
        status: "ok",
        snapshot: { availableHours: 32, pendingHours: 0 },
      },
    ],
    requests: [
      {
        id: "req_1",
        employeeName: "Alex Carter",
        employeeId: "emp_alex",
        locationId: "loc_us_ny",
        hours: 8,
        startDate: "2026-06-20",
        endDate: "2026-06-20",
        reason: "Existing pending request",
        status: "pending_approval",
      },
    ],
    feedback: null,
    isLoading: false,
  },
  partialFailure: {
    rows: [
      {
        employeeId: "emp_alex",
        employeeName: "Alex Carter",
        locationId: "loc_us_ny",
        status: "ok",
        snapshot: { availableHours: 64, pendingHours: 8 },
      },
      {
        employeeId: "emp_jordan",
        employeeName: "Jordan Lee",
        locationId: "loc_us_ca",
        status: "error",
        error: { message: "Balance temporarily unavailable" },
      },
    ],
    requests: [],
    feedback: {
      tone: "warning",
      title: "Partial hydration",
      message: "One team row failed to hydrate and should be retried without blocking the rest.",
    },
    isLoading: false,
  },
  approvalConflict: {
    rows: [
      {
        employeeId: "emp_alex",
        employeeName: "Alex Carter",
        locationId: "loc_us_ny",
        status: "ok",
        snapshot: { availableHours: 56, pendingHours: 16 },
      },
    ],
    requests: [
      {
        id: "req_1",
        employeeName: "Alex Carter",
        employeeId: "emp_alex",
        locationId: "loc_us_ny",
        hours: 8,
        startDate: "2026-06-20",
        endDate: "2026-06-20",
        reason: "Existing pending request",
        status: "pending_approval",
      },
    ],
    feedback: {
      tone: "danger",
      title: "Conflict or validation error",
      message: "Mock HCM generated a conflict response.",
    },
    isLoading: false,
  },
};
