import { useQuery } from '@tanstack/react-query';
import { fileApi } from '../../api/file.api';
import { queryKeys } from '../queryKeys';
import { anyEncrypting, ENCRYPTING_POLL_MS } from '../../lib/batchStatus';

export function useMyBatches() {
  return useQuery({
    queryKey: queryKeys.myBatches,
    queryFn: fileApi.getMyBatches,
    refetchInterval: (query) => (anyEncrypting(query.state.data) ? ENCRYPTING_POLL_MS : false),
  });
}
