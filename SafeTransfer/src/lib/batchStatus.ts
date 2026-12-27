import {isAxiosError} from "axios";
import type {BatchStatus} from "@/types/file.types.ts";

export const ENCRYPTING_POLL_MS = 4000;

export const isEncrypting = (status?: BatchStatus) => status === "Encrypting";

export const anyEncrypting = (batches?: { status: BatchStatus }[]) =>
    !!batches?.some((b) => isEncrypting(b.status));

export const isStillEncryptingError = (error: unknown) =>
    isAxiosError(error) && error.response?.status === 409;
