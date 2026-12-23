import apiClient from './axios';
import type {
  CreateLinkRequest,
  CreatedLinkResponse,
  LinkBatchResponse,
  LinkInfoResponse,
  LinkResponse,
  OpenLinkRequest,
} from '../types/link.types';

export const linkApi = {
  getInfo: async (linkId: string): Promise<LinkInfoResponse> => {
    const response = await apiClient.get<LinkInfoResponse>(`/api/links/${linkId}`);
    return response.data;
  },

  open: async (linkId: string, data: OpenLinkRequest): Promise<LinkBatchResponse> => {
    const response = await apiClient.post<LinkBatchResponse>(`/api/links/${linkId}/open`, data);
    return response.data;
  },

  downloadFile: async (
    linkId: string,
    fileId: string,
    data: OpenLinkRequest,
    onProgress?: (loaded: number, total: number | undefined) => void
  ): Promise<Blob> => {
    const response = await apiClient.post<Blob>(`/api/links/${linkId}/files/${fileId}/download`, data, {
      responseType: 'blob',
      onDownloadProgress: (event) => onProgress?.(event.loaded, event.total),
    });
    return response.data;
  },

  getBatchLinks: async (batchId: string): Promise<LinkResponse[]> => {
    const response = await apiClient.get<LinkResponse[]>(`/api/batch/${batchId}/links`);
    return response.data;
  },

  createLink: async (batchId: string, data: CreateLinkRequest): Promise<CreatedLinkResponse> => {
    const response = await apiClient.post<CreatedLinkResponse>(`/api/batch/${batchId}/links`, data);
    return response.data;
  },

  revokeLink: async (batchId: string, linkId: string): Promise<LinkResponse[]> => {
    const response = await apiClient.delete<LinkResponse[]>(`/api/batch/${batchId}/links/${linkId}`);
    return response.data;
  },
};
