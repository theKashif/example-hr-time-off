"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { simulateAnniversary } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function useAnniversaryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: simulateAnniversary,
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.balance(variables.employeeId, variables.locationId),
      });
    },
  });
}
