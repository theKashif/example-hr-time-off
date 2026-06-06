import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EmployeeDashboard } from "@/components/employee/employee-dashboard";
import { createHcmError } from "@/lib/errors/hcmErrors";
import * as hcmApi from "@/lib/api/hcm";

vi.mock("@/lib/api/hcm", () => ({
  fetchBalance: vi.fn(),
  fetchEmployeeRequests: vi.fn(),
  createTimeOffRequest: vi.fn(),
  simulateAnniversary: vi.fn(),
}));

const employee = {
  id: "emp_alex",
  name: "Alex Carter",
  managerId: "mgr_sam",
  locationIds: ["loc_us_ny"],
  anniversaryDate: "2021-06-15",
};

function renderWithClient(ui) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("EmployeeDashboard", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  test("shows optimistic pending request immediately on submit", async () => {
    const user = userEvent.setup();
    let resolveCreate;

    hcmApi.fetchBalance
      .mockResolvedValueOnce({
        data: {
          employeeId: "emp_alex",
          locationId: "loc_us_ny",
          availableHours: 64,
          pendingHours: 8,
          version: 4,
          updatedAt: "2026-06-06T10:00:00.000Z",
          readAt: "2026-06-06T10:00:00.000Z",
          source: "mock_hcm",
        },
      })
      .mockResolvedValueOnce({
        data: {
          employeeId: "emp_alex",
          locationId: "loc_us_ny",
          availableHours: 56,
          pendingHours: 16,
          version: 5,
          updatedAt: "2026-06-06T10:00:05.000Z",
          readAt: "2026-06-06T10:00:05.000Z",
          source: "mock_hcm",
        },
      });
    hcmApi.fetchEmployeeRequests
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({
        data: [
          {
            id: "req_saved",
            type: "vacation",
            startDate: "2026-07-15",
            endDate: "2026-07-15",
            hours: 8,
            reason: "Family trip",
            status: "pending_approval",
          },
        ],
      });
    hcmApi.createTimeOffRequest.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        })
    );
    hcmApi.simulateAnniversary.mockResolvedValue({ data: {} });

    renderWithClient(<EmployeeDashboard employee={employee} />);

    await screen.findByText("Alex Carter");
    await user.type(
      screen.getByPlaceholderText("Tell your manager what this time off is for"),
      "Family trip"
    );
    await user.click(screen.getByRole("button", { name: "Submit Request" }));

    expect(await screen.findByText("Pending sync")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submitting..." })).toBeInTheDocument();

    resolveCreate({
      data: {
        requestId: "req_saved",
        status: "pending_approval",
        mutationState: "accepted_unreconciled",
        predictedBalance: { availableHours: 56 },
      },
    });

    await waitFor(() => {
      expect(screen.getByText("Change verified with HCM")).toBeInTheDocument();
    });
  });

  test("rolls back and surfaces an error when HCM rejects the request", async () => {
    const user = userEvent.setup();
    const insufficientError = createHcmError({
      code: "INSUFFICIENT_BALANCE",
      message: "Requested hours exceed the available balance.",
      status: 422,
    });

    hcmApi.fetchBalance.mockResolvedValue({
      data: {
        employeeId: "emp_alex",
        locationId: "loc_us_ny",
        availableHours: 64,
        pendingHours: 8,
        version: 4,
        updatedAt: "2026-06-06T10:00:00.000Z",
        readAt: "2026-06-06T10:00:00.000Z",
        source: "mock_hcm",
      },
    });
    hcmApi.fetchEmployeeRequests.mockResolvedValue({ data: [] });
    hcmApi.createTimeOffRequest.mockRejectedValue(insufficientError);
    hcmApi.simulateAnniversary.mockResolvedValue({ data: {} });

    renderWithClient(<EmployeeDashboard employee={employee} />);

    await screen.findByText("Alex Carter");
    await user.type(
      screen.getByPlaceholderText("Tell your manager what this time off is for"),
      "Rejected by HCM"
    );
    await user.click(screen.getByRole("button", { name: "Submit Request" }));

    await waitFor(() => {
      expect(screen.getByText("Request failed")).toBeInTheDocument();
    });
    expect(screen.queryByText("Pending sync")).not.toBeInTheDocument();
    expect(screen.getAllByText("64h").length).toBeGreaterThan(0);
  });
});
