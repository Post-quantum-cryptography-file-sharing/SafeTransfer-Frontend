import { useQuery } from '@tanstack/react-query';
import { fileApi } from '../../api/file.api';
import { queryKeys } from '../queryKeys';
import { anyEncrypting, ENCRYPTING_POLL_MS } from '../../lib/batchStatus';

export function useSharedBatches() {
  return useQuery({
    queryKey: queryKeys.sharedBatches,
    queryFn: fileApi.getSharedBatches,
    refetchInterval: (query) => (anyEncrypting(query.state.data) ? ENCRYPTING_POLL_MS : false),
  });
}
