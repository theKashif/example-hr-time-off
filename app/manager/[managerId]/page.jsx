import { notFound } from "next/navigation";
import { ManagerDashboard } from "@/components/manager/manager-dashboard";
import { AppShell } from "@/components/shared/app-shell";
import { getDemoEmployeeById, getDemoEmployees, getDemoManagerById } from "@/lib/demo/directory";

export default async function ManagerPage({ params }) {
  const { managerId } = await params;
  const manager = getDemoManagerById(managerId);

  if (!manager) {
    notFound();
  }

  const employees = manager.employeeIds
    .map((employeeId) => getDemoEmployeeById(employeeId))
    .filter(Boolean);

  return (
    <AppShell
      title="Manager View"
      eyebrow="Batch hydration plus optimistic approval decisions."
    >
      <ManagerDashboard manager={manager} employees={employees} />
    </AppShell>
  );
}
