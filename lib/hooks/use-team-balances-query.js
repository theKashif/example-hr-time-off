"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchBalances } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function useTeamBalancesQuery(items) {
  return useQuery({
    queryKey: queryKeys.balances(items),
    queryFn: () => fetchBalances(items),
    enabled: Array.isArray(items) && items.length > 0,
  });
}
