import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchUserApprovalsApi,
  approveUserRequestApi,
  bulkApproveUsersApi,
} from '@/services/api/user-management';

export const useUserApprovalData = () => {
  return useQuery({
    queryKey: ['userApprovalData'],
    queryFn: fetchUserApprovalsApi,
  });
};

export const useApproveUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      action,
    }: {
      userId: string;
      action: 'approve' | 'reject';
    }) => {
      return approveUserRequestApi(userId, action);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userApprovalData'] });
    },
  });
};

export const useBulkApprove = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userIds: string[]) => {
      return bulkApproveUsersApi(userIds);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userApprovalData'] });
    },
  });
};
