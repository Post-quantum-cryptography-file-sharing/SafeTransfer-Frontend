import {useCallback, useState} from "react";
import {FilePreviewDialog} from "@/components/FilePreviewDialog.tsx";
import type {FileResponse} from "@/types/file.types.ts";
import {useLocation, useParams} from "react-router-dom";
import {useQuery} from "@tanstack/react-query";
import {isAxiosError} from "axios";
import {RotateCw, ShieldCheck} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Card, CardContent} from "@/components/ui/card.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {ENCRYPTING_POLL_MS, isEncrypting} from "@/lib/batchStatus.ts";
import {linkApi} from "@/api/link.api.ts";
import {queryKeys} from "@/hooks/queryKeys.ts";
import {useLinkDownloads} from "@/hooks/useLinkDownloads.ts";
import {PublicHeader} from "@/components/PublicHeader.tsx";
import {PublicFooter} from "@/components/PublicFooter.tsx";
import {StyledAvatar} from "@/components/StyledAvatar.tsx";
import {ExpiresAtBadge} from "@/components/ExpiresAtBadge.tsx";
import {LinkFilesCard} from "@/components/link/LinkFilesCard.tsx";
import {LinkIncomplete, LinkLoading, LinkPasswordForm, LinkUnavailable} from "@/components/link/LinkStates.tsx";
import {formatBytes} from "@/lib/formatBytes.ts";
import type {LinkBatchResponse, OpenLinkRequest} from "@/types/link.types.ts";

const hasStatus = (error: unknown, status: number) => isAxiosError(error) && error.response?.status === status;

export function SharedLinkPage() {
    const {id = ""} = useParams();
    const secret = useLocation().hash.slice(1);
    const [password, setPassword] = useState<string | null>(null);

    const info = useQuery({
        queryKey: queryKeys.linkInfo(id),
        queryFn: () => linkApi.getInfo(id),
        enabled: !!secret,
        retry: false,
    });

    const requiresPassword = info.data?.requiresPassword ?? false;
    const access: OpenLinkRequest = {secret, password: password ?? undefined};

    const opened = useQuery({
        queryKey: queryKeys.linkBatch(id, password),
        queryFn: () => linkApi.open(id, access),
        enabled: !!info.data && (!requiresPassword || password !== null),
        retry: false,
        staleTime: Infinity,
        refetchInterval: (query) => (isEncrypting(query.state.data?.status) ? ENCRYPTING_POLL_MS : false),
    });

    if (!secret) return <LinkIncomplete linkId={id}/>;
    if (info.isPending) return <LinkLoading/>;
    if (info.isError) return <LinkUnavailable/>;
    if (opened.data) {
        return (
            <SharedFiles
                linkId={id}
                access={access}
                batch={opened.data}
                isRefreshing={opened.isFetching}
                onRetry={() => opened.refetch()}
            />
        );
    }
    if (opened.isError && !hasStatus(opened.error, 401)) return <LinkUnavailable/>;
    if (requiresPassword) {
        return (
            <LinkPasswordForm
                isPending={opened.isFetching}
                isWrong={hasStatus(opened.error, 401) && !opened.isFetching}
                onSubmit={setPassword}
            />
        );
    }
    return <LinkLoading/>;
}

interface SharedFilesProps {
    linkId: string;
    access: OpenLinkRequest;
    batch: LinkBatchResponse;
    isRefreshing: boolean;
    onRetry: () => void;
}

function NotReadyCard({failed, isRefreshing, onRetry}: { failed: boolean; isRefreshing: boolean; onRetry: () => void }) {
    return (
        <Card>
            <CardContent className="flex flex-col items-start gap-3">
                {failed ? (
                    <p className="text-destructive">
                        These files couldn't be prepared. Ask the person who shared them to upload them again.
                    </p>
                ) : (
                    <>
                        <p className="flex items-center gap-2 font-medium">
                            <Spinner/>
                            These files are still being prepared
                        </p>
                        <p className="text-sm text-muted-foreground">
                            They're being encrypted for this link right now. This page checks again by itself, or you
                            can retry in a moment.
                        </p>
                        <Button variant="outline" onClick={onRetry} disabled={isRefreshing}>
                            {isRefreshing ? <Spinner/> : <RotateCw/>}
                            Retry
                        </Button>
                    </>
                )}
            </CardContent>
        </Card>
    );
}

function SharedFiles({linkId, access, batch, isRefreshing, onRetry}: SharedFilesProps) {
    const {downloads, allProgress, isBusy, download, downloadAll} = useLinkDownloads(linkId, access);
    const totalBytes = batch.files.reduce((sum, f) => sum + f.sizeBytes, 0);
    const fileCount = batch.files.length;
    const [preview, setPreview] = useState<FileResponse | null>(null);
    const load = useCallback((f: FileResponse) => linkApi.downloadFile(linkId, f.id, {secret: access.secret, password: access.password}), [linkId, access.secret, access.password]);

    return (
        <div className="min-h-dvh bg-background">
            <PublicHeader/>
            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <StyledAvatar name={batch.ownerName} size="sm"/>
                        <span>
                            <span className="font-medium text-foreground">{batch.ownerName}</span> shared files with you
                        </span>
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight break-words">{batch.title}</h1>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground">
                        <span>{fileCount} {fileCount === 1 ? "file" : "files"} · {formatBytes(totalBytes)}</span>
                        <ExpiresAtBadge expiresAtString={batch.expiresAt}/>
                    </div>
                </div>

                {batch.status !== "Ready" ? (
                    <NotReadyCard failed={batch.status === "Failed"} isRefreshing={isRefreshing} onRetry={onRetry}/>
                ) : (
                <LinkFilesCard
                    files={batch.files}
                    downloads={downloads}
                    allProgress={allProgress}
                    isBusy={isBusy}
                    onDownload={download}
                    onDownloadAll={() => downloadAll(batch.files, batch.title)}
                    onPreview={setPreview}
                />
                )}
                <FilePreviewDialog file={preview} load={load} onClose={() => setPreview(null)}/>

                <p className="flex items-start gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="size-4 shrink-0 mt-0.5"/>
                    These files are stored encrypted with post-quantum Ring-LWE. Each one is decrypted as you
                    download it, so larger files take a little longer to start.
                </p>

                <div className="pt-4">
                    <PublicFooter/>
                </div>
            </main>
        </div>
    );
}
