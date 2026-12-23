import { useMutation, useQueryClient } from '@tanstack/react-query';
import { linkApi } from '../../api/link.api';
import { queryKeys } from '../queryKeys';
import type { CreateLinkRequest } from '../../types/link.types';

interface CreateLinkParams {
  batchId: string;
  data: CreateLinkRequest;
}

export function useCreateLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ batchId, data }: CreateLinkParams) => linkApi.createLink(batchId, data),
    onSuccess: (_, { batchId }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.batchLinks(batchId) });
    },
  });
}
