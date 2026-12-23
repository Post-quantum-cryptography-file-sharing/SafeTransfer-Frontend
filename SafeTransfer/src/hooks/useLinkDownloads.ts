import {useState} from "react";
import JSZip from "jszip";
import {linkApi} from "@/api/link.api.ts";
import {saveBlob} from "@/lib/saveBlob.ts";
import type {FileResponse} from "@/types/file.types.ts";
import type {OpenLinkRequest} from "@/types/link.types.ts";

export type LinkDownloadStatus = "decrypting" | "downloading" | "done" | "failed";

export interface LinkDownloadState {
    status: LinkDownloadStatus;
    loaded: number;
}

export function useLinkDownloads(linkId: string, access: OpenLinkRequest) {
    const [downloads, setDownloads] = useState<Record<string, LinkDownloadState>>({});
    const [allProgress, setAllProgress] = useState<{ current: number; total: number } | null>(null);

    const update = (fileId: string, state: LinkDownloadState) =>
        setDownloads((prev) => ({...prev, [fileId]: state}));

    const fetchFile = async (file: FileResponse) => {
        update(file.id, {status: "decrypting", loaded: 0});
        try {
            const blob = await linkApi.downloadFile(linkId, file.id, access, (loaded) =>
                update(file.id, {status: "downloading", loaded})
            );
            update(file.id, {status: "done", loaded: file.sizeBytes});
            return blob;
        } catch {
            update(file.id, {status: "failed", loaded: 0});
            return null;
        }
    };

    const download = async (file: FileResponse) => {
        const blob = await fetchFile(file);
        if (blob) saveBlob(blob, file.fileName);
    };

    const downloadAll = async (files: FileResponse[], zipName: string) => {
        const zip = new JSZip();
        let added = 0;
        for (let i = 0; i < files.length; i++) {
            setAllProgress({current: i + 1, total: files.length});
            const blob = await fetchFile(files[i]);
            if (blob) {
                zip.file(files[i].fileName, blob);
                added++;
            }
        }
        if (added > 0) {
            saveBlob(await zip.generateAsync({type: "blob"}), `${zipName}.zip`);
        }
        setAllProgress(null);
    };

    const isBusy = allProgress !== null || Object.values(downloads).some(
        (d) => d.status === "decrypting" || d.status === "downloading"
    );

    return {downloads, allProgress, isBusy, download, downloadAll};
}
