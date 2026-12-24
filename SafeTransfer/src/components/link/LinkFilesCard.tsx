import {Archive, Check, Download, Eye, RotateCw} from "lucide-react";
import {getPreviewKind} from "@/lib/getPreviewKind.ts";
import {Button} from "@/components/ui/button.tsx";
import {Card, CardAction, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Progress} from "@/components/ui/progress.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {formatBytes} from "@/lib/formatBytes.ts";
import {getFileIcon} from "@/lib/getFileIcon.tsx";
import type {FileResponse} from "@/types/file.types.ts";
import type {LinkDownloadState} from "@/hooks/useLinkDownloads.ts";

interface LinkFilesCardProps {
    files: FileResponse[];
    downloads: Record<string, LinkDownloadState>;
    allProgress: { current: number; total: number } | null;
    isBusy: boolean;
    onDownload: (file: FileResponse) => void;
    onDownloadAll: () => void;
    onPreview: (file: FileResponse) => void;
}

function FileStatus({file, state}: { file: FileResponse; state?: LinkDownloadState }) {
    if (state?.status === "decrypting") {
        return <span className="text-sm text-muted-foreground whitespace-nowrap">Decrypting…</span>;
    }
    if (state?.status === "downloading") {
        return (
            <span className="text-sm text-muted-foreground whitespace-nowrap">
                {formatBytes(state.loaded)} of {formatBytes(file.sizeBytes)}
            </span>
        );
    }
    if (state?.status === "done") {
        return (
            <span className="flex items-center gap-1 text-sm text-green-700 whitespace-nowrap">
                <Check className="size-3.5"/>
                Downloaded
            </span>
        );
    }
    if (state?.status === "failed") {
        return <span className="text-sm text-destructive whitespace-nowrap">Download failed</span>;
    }
    return <span className="text-sm text-muted-foreground whitespace-nowrap">{formatBytes(file.sizeBytes)}</span>;
}

export function LinkFilesCard({files, downloads, allProgress, isBusy, onDownload, onDownloadAll, onPreview}: LinkFilesCardProps) {
    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle className="font-semibold">Files</CardTitle>
                {files.length > 1 && (
                    <CardAction className="self-center">
                        <Button variant="outline" onClick={onDownloadAll} disabled={isBusy}>
                            {allProgress ? <Spinner/> : <Archive/>}
                            {allProgress ? `Downloading ${allProgress.current} of ${allProgress.total}` : "Download all"}
                        </Button>
                    </CardAction>
                )}
            </CardHeader>
            <CardContent>
                <ul className="flex flex-col">
                    {files.map((file) => {
                        const state = downloads[file.id];
                        const isActive = state?.status === "decrypting" || state?.status === "downloading";
                        const percent = Math.min(100, Math.round((state?.loaded ?? 0) / Math.max(file.sizeBytes, 1) * 100));

                        return (
                            <li key={file.id} className="flex flex-col gap-2 py-2">
                                <div className="flex items-center gap-3">
                                    {getFileIcon(file.fileName, "size-4 shrink-0")}
                                    <span className="flex-1 min-w-0 truncate text-base">{file.fileName}</span>
                                    <FileStatus file={file} state={state}/>
                                    {getPreviewKind(file.fileName) && (
                                        <Button variant="outline" size="icon" aria-label={`Preview ${file.fileName}`}
                                                onClick={() => onPreview(file)}>
                                            <Eye/>
                                        </Button>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        aria-label={state?.status === "failed" ? `Retry ${file.fileName}` : `Download ${file.fileName}`}
                                        disabled={isActive || allProgress !== null}
                                        onClick={() => onDownload(file)}
                                    >
                                        {isActive ? <Spinner/> : state?.status === "failed" ? <RotateCw/> : <Download/>}
                                    </Button>
                                </div>
                                {state?.status === "downloading" && (
                                    <Progress
                                        value={percent}
                                        aria-label={`Downloading ${file.fileName}`}
                                        className="pl-7 pr-11"
                                    />
                                )}
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
        </Card>
    );
}
