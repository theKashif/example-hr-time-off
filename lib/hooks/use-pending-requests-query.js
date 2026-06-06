"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPendingApprovals } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function usePendingRequestsQuery(managerId) {
  return useQuery({
    queryKey: queryKeys.approvals(managerId),
    queryFn: () => fetchPendingApprovals(managerId),
    enabled: Boolean(managerId),
    refetchInterval: (query) => {
      const requests = query.state.data?.data ?? [];
      return requests.length ? 5000 : false;
    },
  });
}
