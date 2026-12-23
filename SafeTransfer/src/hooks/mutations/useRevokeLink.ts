import { useMutation, useQueryClient } from '@tanstack/react-query';
import { linkApi } from '../../api/link.api';
import { queryKeys } from '../queryKeys';

interface RevokeLinkParams {
  batchId: string;
  linkId: string;
}

export function useRevokeLink() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ batchId, linkId }: RevokeLinkParams) => linkApi.revokeLink(batchId, linkId),
    onSuccess: (links, { batchId }) => {
      queryClient.setQueryData(queryKeys.batchLinks(batchId), links);
    },
  });
}
