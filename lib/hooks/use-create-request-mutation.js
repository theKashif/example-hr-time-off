"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTimeOffRequest } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function useCreateRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTimeOffRequest,
    onMutate: async (variables) => {
      const balanceKey = queryKeys.balance(
        variables.employeeId,
        variables.locationId
      );
      const requestsKey = queryKeys.requests(variables.employeeId);

      await Promise.all([
        queryClient.cancelQueries({ queryKey: balanceKey }),
        queryClient.cancelQueries({ queryKey: requestsKey }),
      ]);

      const previousBalance = queryClient.getQueryData(balanceKey);
      const previousRequests = queryClient.getQueryData(requestsKey);

      queryClient.setQueryData(balanceKey, (current) => {
        if (!current?.data) return current;

        return {
          ...current,
          data: {
            ...current.data,
            availableHours: Math.max(
              current.data.availableHours - Number(variables.hours),
              0
            ),
            pendingHours: current.data.pendingHours + Number(variables.hours),
            readAt: new Date().toISOString(),
          },
        };
      });

      queryClient.setQueryData(requestsKey, (current) => {
        const optimisticRequest = {
          id: `optimistic-${variables.mutationId}`,
          mutationId: variables.mutationId,
          employeeId: variables.employeeId,
          locationId: variables.locationId,
          type: variables.type,
          hours: Number(variables.hours),
          startDate: variables.startDate,
          endDate: variables.endDate,
          reason: variables.reason,
          status: "pending_approval",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          version: 0,
          optimistic: true,
        };

        return {
          data: [optimisticRequest, ...(current?.data ?? [])],
        };
      });

      return { previousBalance, previousRequests, balanceKey, requestsKey };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousBalance) {
        queryClient.setQueryData(context.balanceKey, context.previousBalance);
      }

      if (context?.previousRequests) {
        queryClient.setQueryData(context.requestsKey, context.previousRequests);
      }
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.balance(variables.employeeId, variables.locationId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.requests(variables.employeeId),
      });
    },
  });
}
