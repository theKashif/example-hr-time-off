import { notFound } from "next/navigation";
import { EmployeeDashboard } from "@/components/employee/employee-dashboard";
import { AppShell } from "@/components/shared/app-shell";
import { getDemoEmployeeById } from "@/lib/demo/directory";

export default async function EmployeePage({ params }) {
  const { employeeId } = await params;
  const employee = getDemoEmployeeById(employeeId);

  if (!employee) {
    notFound();
  }

  return (
    <AppShell
      title="Employee View"
      eyebrow="Instant feedback with explicit HCM reconciliation."
    >
      <EmployeeDashboard employee={employee} />
    </AppShell>
  );
}
