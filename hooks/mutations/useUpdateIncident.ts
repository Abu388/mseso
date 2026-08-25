import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createIncidentSchema, type CreateIncidentFormValues } from './useCreateIncident';
import { Incident, IncidentStatus } from '@/types/incident';
import { updateIncidentApi, UpdateIncidentPayload } from '@/services/api/incidents';

export { createIncidentSchema };
export type { CreateIncidentFormValues, UpdateIncidentPayload };

export const useUpdateIncident = (onSuccessCallback?: () => void) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: UpdateIncidentPayload) => updateIncidentApi(values),
    onMutate: async (values) => {
      await queryClient.cancelQueries({ queryKey: ['incidentsList'] });

      const previousIncidents = queryClient.getQueryData<Incident[]>(['incidentsList']);

      queryClient.setQueryData<Incident[]>(['incidentsList'], (old) =>
        old?.map((inc) =>
          inc.id === values.id
            ? { ...inc, ...values, status: values.status, lastUpdate: values.lastUpdate }
            : inc
        )
      );

      return { previousIncidents };
    },
    onError: (_err, _values, context) => {
      if (context?.previousIncidents) {
        queryClient.setQueryData(['incidentsList'], context.previousIncidents);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['incidentsList'] });
      if (onSuccessCallback) onSuccessCallback();
    }
  });
};

