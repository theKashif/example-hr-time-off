import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ManagerDashboard } from "@/components/manager/manager-dashboard";
import * as hcmApi from "@/lib/api/hcm";

vi.mock("@/lib/api/hcm", () => ({
  fetchBalances: vi.fn(),
  fetchPendingApprovals: vi.fn(),
  approveTimeOffRequest: vi.fn(),
  rejectTimeOffRequest: vi.fn(),
}));

const manager = {
  id: "mgr_sam",
  name: "Sam",
  employeeIds: ["emp_alex", "emp_jordan"],
};

const employees = [
  {
    id: "emp_alex",
    name: "Alex Carter",
    locationIds: ["loc_us_ny"],
  },
  {
    id: "emp_jordan",
    name: "Jordan Lee",
    locationIds: ["loc_us_ca"],
  },
];

function renderWithClient(ui) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("ManagerDashboard", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  test("hydrates team balances and approves a request with optimistic feedback", async () => {
    const user = userEvent.setup();

    hcmApi.fetchBalances
      .mockResolvedValueOnce({
        data: [
          {
            employeeId: "emp_alex",
            locationId: "loc_us_ny",
            status: "ok",
            snapshot: { availableHours: 64, pendingHours: 8 },
          },
          {
            employeeId: "emp_jordan",
            locationId: "loc_us_ca",
            status: "ok",
            snapshot: { availableHours: 32, pendingHours: 0 },
          },
        ],
      })
      .mockResolvedValueOnce({
        data: [
          {
            employeeId: "emp_alex",
            locationId: "loc_us_ny",
            status: "ok",
            snapshot: { availableHours: 64, pendingHours: 0 },
          },
          {
            employeeId: "emp_jordan",
            locationId: "loc_us_ca",
            status: "ok",
            snapshot: { availableHours: 32, pendingHours: 0 },
          },
        ],
      });
    hcmApi.fetchPendingApprovals
      .mockResolvedValueOnce({
        data: [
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
      })
      .mockResolvedValueOnce({ data: [] });
    hcmApi.approveTimeOffRequest.mockResolvedValue({
      data: {
        requestId: "req_1",
        status: "approved",
        mutationState: "accepted_unreconciled",
      },
    });
    hcmApi.rejectTimeOffRequest.mockResolvedValue({ data: {} });

    renderWithClient(<ManagerDashboard manager={manager} employees={employees} />);

    await screen.findAllByText("Alex Carter");
    await user.click(screen.getAllByRole("button", { name: /Alex Carter/i })[0]);
    await user.click(screen.getByRole("button", { name: "Approve" }));

    await waitFor(() => {
      expect(screen.getByText("Approval sent for verification")).toBeInTheDocument();
    });
  });
});
