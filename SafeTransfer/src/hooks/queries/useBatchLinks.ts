import { useQuery } from '@tanstack/react-query';
import { linkApi } from '../../api/link.api';
import { queryKeys } from '../queryKeys';

export function useBatchLinks(batchId: string) {
  return useQuery({
    queryKey: queryKeys.batchLinks(batchId),
    queryFn: () => linkApi.getBatchLinks(batchId),
    enabled: !!batchId,
  });
}
