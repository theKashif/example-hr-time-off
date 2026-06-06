import { getDemoEmployeeById, getDemoManagerById } from "@/lib/demo/directory";

describe("demo directory", () => {
  test("resolves known employee ids", () => {
    expect(getDemoEmployeeById("emp_alex")?.name).toBe("Alex Carter");
  });

  test("resolves known manager ids", () => {
    expect(getDemoManagerById("mgr_sam")?.employeeIds).toContain("emp_alex");
  });
});
