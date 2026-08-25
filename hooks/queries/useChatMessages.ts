import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchChatMessages, sendChatMessage } from '@/services/api/communication';
import type { ChatMessage } from '@/types/communication';

export function useChatMessages(chatId: string | null) {
  const queryClient = useQueryClient();

  const query = useQuery<ChatMessage[]>({
    queryKey: ['chat-messages', chatId],
    queryFn: () => fetchChatMessages(chatId!),
    enabled: !!chatId,
  });

  const sendMutation = useMutation({
    mutationFn: (content: string) => sendChatMessage(chatId!, content),
    onSuccess: (newMessage) => {
      queryClient.setQueryData<ChatMessage[]>(['chat-messages', chatId], (old = []) => [
        ...old,
        newMessage,
      ]);
    },
  });

  return {
    ...query,
    sendMessage: sendMutation.mutateAsync,
    isSending: sendMutation.isPending,
  };
}
