"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchBalance } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function useBalanceQuery(employeeId, locationId) {
  return useQuery({
    queryKey: queryKeys.balance(employeeId, locationId),
    queryFn: () => fetchBalance(employeeId, locationId),
    enabled: Boolean(employeeId && locationId),
  });
}
