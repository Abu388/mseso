import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchUserManagementApi,
  addUserApi,
  inviteUserApi,
  editUserApi,
  deleteUserApi,
} from '@/services/api/user-management';
import type { UserAccount } from '@/types/user-management';

export const useUserManagement = () => {
  return useQuery({
    queryKey: ['userManagementData'],
    queryFn: fetchUserManagementApi,
  });
};

export const useAddUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (user: Omit<UserAccount, 'id' | 'lastActive'>) =>
      addUserApi(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userManagementData'] });
    },
  });
};

export const useInviteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitee: { email: string; role: string; department: string }) =>
      inviteUserApi(invitee),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userManagementData'] });
    },
  });
};

export const useEditUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (user: UserAccount) => editUserApi(user),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userManagementData'] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUserApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userManagementData'] });
    },
  });
};
