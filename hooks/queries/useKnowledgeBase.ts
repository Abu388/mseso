import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchKnowledgeBaseDataApi, createKbArticleApi } from '@/services/api/support';

export const useKnowledgeBaseData = () => {
  return useQuery({
    queryKey: ['knowledgeBaseData'],
    queryFn: fetchKnowledgeBaseDataApi,
  });
};

export const useAddKnowledgeBaseArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      title,
      category,
      content,
      status,
    }: {
      title: string;
      category?: string;
      content?: string;
      status?: 'Published' | 'Draft';
    }) => createKbArticleApi(title, category, content, status),
    onSuccess: (newArticle) => {
      queryClient.setQueryData(
        ['knowledgeBaseData'],
        (oldData: any) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            articles: [newArticle, ...oldData.articles],
          };
        }
      );
    },
  });
};
