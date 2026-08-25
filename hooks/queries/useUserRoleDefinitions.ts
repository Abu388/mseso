import { useQuery } from '@tanstack/react-query';
import { fetchRoleDefinitionsApi } from '@/services/api/user-management';

export const useUserRoleDefinitions = () => {
  return useQuery({
    queryKey: ['userRoleDefinitions'],
    queryFn: fetchRoleDefinitionsApi,
  });
};
