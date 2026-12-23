export const queryKeys = {
  currentUser: ['currentUser'] as const,

  myBatches: ['batches', 'my'] as const,
  sharedBatches: ['batches', 'shared'] as const,
  batch: (id: string) => ['batches', id] as const,
  batchLinks: (id: string) => ['batches', id, 'links'] as const,

  linkInfo: (id: string) => ['links', id] as const,
  linkBatch: (id: string, password: string | null) => ['links', id, 'open', password] as const,

  userSearch: (query: string) => ['users', 'search', query] as const,
} as const;
