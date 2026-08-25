import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchFaqDataApi, createFaqApi } from '@/services/api/support';
import type { FaqItemRecord } from '@/types/faq';

export const useFaqData = () => {
  return useQuery({
    queryKey: ['faqManagementData'],
    queryFn: fetchFaqDataApi,
  });
};

export const useAddFaqItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (newFaq: Omit<FaqItemRecord, 'id' | 'createdDate' | 'updatedDate'>) =>
      createFaqApi(newFaq),
    onSuccess: (createdItem) => {
      queryClient.setQueryData(
        ['faqManagementData'],
        (oldData: any) => {
          if (!oldData) return oldData;
          const updatedFaqs = [createdItem, ...oldData.faqs];
          const unpublishedCount = updatedFaqs.filter((f: FaqItemRecord) => f.status === 'Unpublished').length;
          const publishedCount = updatedFaqs.filter((f: FaqItemRecord) => f.status === 'Published').length;
          const draftCount = updatedFaqs.filter((f: FaqItemRecord) => f.status === 'Draft').length;

          return {
            metrics: { unpublishedCount, publishedCount, draftCount },
            faqs: updatedFaqs,
          };
        }
      );
    },
  });
};
