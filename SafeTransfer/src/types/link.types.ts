import type {BatchStatus, FileResponse} from './file.types';

export interface LinkInfoResponse {
  requiresPassword: boolean;
}

export interface LinkBatchResponse {
  title: string;
  ownerName: string;
  expiresAt: string;
  files: FileResponse[];
  status: BatchStatus;
}

export interface OpenLinkRequest {
  secret: string;
  password?: string;
}

export interface LinkResponse {
  id: string;
  secret: string | null;
  createdAt: string;
  expiresAt: string;
  hasPassword: boolean;
}

export interface CreatedLinkResponse {
  id: string;
  secret: string;
  expiresAt: string;
  hasPassword: boolean;
}

export interface CreateLinkRequest {
  expiresAt?: string;
  password?: string;
}
