import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchReportedBugsApi, createBugApi } from '@/services/api/support';
import type { ReportedBugItem, BugSeverity } from '@/types/bugs';

export const useReportedBugs = () => {
  return useQuery({
    queryKey: ['reportedBugsQueue'],
    queryFn: fetchReportedBugsApi,
  });
};

export const useAddReportedBug = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ title, severity, description }: { title: string; severity?: BugSeverity; description?: string }) =>
      createBugApi(title, severity, description),
    onSuccess: (newBug) => {
      queryClient.setQueryData(['reportedBugsQueue'], (oldBugs: ReportedBugItem[] | undefined) => {
        if (!oldBugs) return [newBug];
        return [newBug, ...oldBugs];
      });
    },
  });
};
