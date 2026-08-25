import { useQuery } from '@tanstack/react-query';
import { fetchContactMessagesApi } from '@/services/api/support';

export const useContactMessages = () => {
  return useQuery({
    queryKey: ['contactMessagesList'],
    queryFn: fetchContactMessagesApi,
  });
};
