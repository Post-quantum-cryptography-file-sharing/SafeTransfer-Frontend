import { useQuery } from '@tanstack/react-query';
import { batchApi } from '../../api/batch.api';
import { queryKeys } from '../queryKeys';
import { isEncrypting, ENCRYPTING_POLL_MS } from '../../lib/batchStatus';

export function useBatch(batchId: string) {
  return useQuery({
    queryKey: queryKeys.batch(batchId),
    queryFn: () => batchApi.getBatch(batchId),
    enabled: !!batchId,
    refetchInterval: (query) => (isEncrypting(query.state.data?.status) ? ENCRYPTING_POLL_MS : false),
  });
}
