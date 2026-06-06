"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { approveTimeOffRequest } from "@/lib/api/hcm";
import { queryKeys } from "@/lib/query/queryKeys";

export function useApproveRequestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: approveTimeOffRequest,
    onMutate: async (variables) => {
      const approvalsKey = queryKeys.approvals(variables.managerId);
      await queryClient.cancelQueries({ queryKey: approvalsKey });
      const previousApprovals = queryClient.getQueryData(approvalsKey);

      queryClient.setQueryData(approvalsKey, (current) => ({
        data: (current?.data ?? []).filter(
          (request) => request.id !== variables.requestId
        ),
      }));

      return { approvalsKey, previousApprovals };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousApprovals) {
        queryClient.setQueryData(context.approvalsKey, context.previousApprovals);
      }
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.approvals(variables.managerId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.balances(variables.teamPairs),
      });
      if (variables.employeeId && variables.locationId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.balance(variables.employeeId, variables.locationId),
        });
      }
      if (variables.employeeId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.requests(variables.employeeId),
        });
      }
    },
  });
}
