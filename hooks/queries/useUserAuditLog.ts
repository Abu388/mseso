import { useQuery } from '@tanstack/react-query';
import { fetchAuditLogApi } from '@/services/api/user-management';

export const useUserAuditLog = () => {
  return useQuery({
    queryKey: ['userAuditLog'],
    queryFn: fetchAuditLogApi,
  });
};
