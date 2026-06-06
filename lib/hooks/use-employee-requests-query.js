"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchEmployeeRequests } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function useEmployeeRequestsQuery(employeeId) {
  return useQuery({
    queryKey: queryKeys.requests(employeeId),
    queryFn: () => fetchEmployeeRequests(employeeId),
    enabled: Boolean(employeeId),
    refetchInterval: (query) => {
      const requests = query.state.data?.data ?? [];
      return requests.some((request) => request.status === "pending_approval")
        ? 5000
        : false;
    },
  });
}
