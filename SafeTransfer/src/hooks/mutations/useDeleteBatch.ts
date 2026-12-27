import { useMutation, useQueryClient } from '@tanstack/react-query';
import { batchApi } from '../../api/batch.api';
import { queryKeys } from '../queryKeys';

export function useDeleteBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (batchId: string) => batchApi.deleteBatch(batchId),
    onSuccess: (_, batchId) => {
      queryClient.removeQueries({ queryKey: queryKeys.batch(batchId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.myBatches });
    },
  });
}
