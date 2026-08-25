import { useQuery } from '@tanstack/react-query';
import { fetchGroupChats as fetchGroupChatsApi } from '@/services/api/communication';
import type { GroupChatItem } from '@/types/communication';

export const useGroupChats = () => {
  return useQuery<GroupChatItem[], Error>({
    queryKey: ['groupChatsList'],
    queryFn: fetchGroupChatsApi,
  });
};

