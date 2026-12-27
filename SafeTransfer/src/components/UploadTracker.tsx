import {useEffect, useState, type ReactNode} from "react";
import {Check, Circle, X} from "lucide-react";
import {
    Trace,
    TraceCollapsible,
    TraceCollapsibleContent,
    TraceCollapsibleTrigger,
    TraceDescription,
    TraceIcon,
    TraceLine,
    TraceTitle,
} from "@/components/ui/trace.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {Button} from "@/components/ui/button.tsx";
import {formatBytes} from "@/lib/formatBytes.ts";
import {encryptedSize} from "@/lib/encryptedSize.ts";

export type UploadPhase = "sending" | "encrypting" | "done" | "failed";
type StepStatus = "done" | "running" | "pending" | "error";

interface UploadTrackerProps {
    phase: UploadPhase;
    progress: number;
    files: File[];
    recipientCount: number;
    createLink?: boolean;
    result?: ReactNode;
    optimized: boolean;
    encryptStartedAt: number | null;
    encryptFinishedAt: number | null;
    errorMessage: string;
    onBack: () => void;
    onClose: () => void;
}

function StepIcon({status}: { status: StepStatus }) {
    return (
        <TraceIcon>
            {status === "done" && <Check className="size-4 text-green-600"/>}
            {status === "running" && <Spinner className="size-4"/>}
            {status === "pending" && <Circle className="size-4 text-muted-foreground"/>}
            {status === "error" && <X className="size-4 text-destructive"/>}
        </TraceIcon>
    );
}

const lineStatus = (status: StepStatus) => (status === "done" ? undefined : status);

function useElapsedSeconds(start: number | null, end: number | null) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (start === null || end !== null) return;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, [start, end]);
    if (start === null) return 0;
    return Math.max(0, Math.round(((end ?? now) - start) / 1000));
}

export function UploadTracker({
    phase, progress, files, recipientCount, createLink = false, result, optimized,
    encryptStartedAt, encryptFinishedAt, errorMessage, onBack, onClose,
}: UploadTrackerProps) {
    const readers = recipientCount + 1 + (createLink ? 1 : 0);
    const copies = files.length * readers;
    const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
    const storedBytes = files.reduce((sum, f) => sum + encryptedSize(f.size, optimized), 0) * readers;
    const elapsed = useElapsedSeconds(encryptStartedAt, encryptFinishedAt);
    const scheme = optimized ? "optimized" : "classic";

    const failedWhileSending = phase === "failed" && encryptStartedAt === null;

    const uploadStatus: StepStatus =
        phase === "sending" ? "running" : failedWhileSending ? "error" : "done";
    const encryptStatus: StepStatus =
        phase === "sending" || failedWhileSending ? "pending"
            : phase === "encrypting" ? "running"
                : phase === "failed" ? "error" : "done";
    const shareStatus: StepStatus = phase === "encrypting" || phase === "done" || (phase === "failed" && !failedWhileSending) ? "done" : "pending";

    return (
        <div className="space-y-4">
            <Trace>
                <TraceLine status={lineStatus(uploadStatus)}>
                    <StepIcon status={uploadStatus}/>
                    <TraceTitle>
                        {uploadStatus === "done" ? "Uploaded" : "Uploading"} {files.length} {files.length === 1 ? "file" : "files"}
                    </TraceTitle>
                    <TraceDescription>
                        {uploadStatus === "running" ? `${progress}%` : formatBytes(totalBytes)}
                    </TraceDescription>
                </TraceLine>

                <TraceLine status={lineStatus(shareStatus)}>
                    <StepIcon status={shareStatus}/>
                    <TraceTitle>
                        {createLink && recipientCount === 0
                            ? (shareStatus === "done" ? "Share link created" : "Create share link")
                            : createLink
                            ? (shareStatus === "done" ? "Shared" : "Share") + ` with ${recipientCount} ${recipientCount === 1 ? "recipient" : "recipients"} and a link`
                            : recipientCount === 0
                            ? (shareStatus === "done" ? "Saved to your files" : "Save to your files")
                            : (shareStatus === "done" ? "Shared" : "Share") + ` with ${recipientCount} ${recipientCount === 1 ? "recipient" : "recipients"}`}
                    </TraceTitle>
                </TraceLine>

                <TraceCollapsible>
                    <TraceCollapsibleTrigger>
                        <TraceLine status={lineStatus(encryptStatus)}>
                            <StepIcon status={encryptStatus}/>
                            <TraceTitle>
                                {encryptStatus === "done" ? "Encrypted" : encryptStatus === "running" ? "Encrypting in the background" : "Encrypt"} with {scheme} Ring-LWE
                            </TraceTitle>
                            <TraceDescription>
                                {encryptStatus === "pending"
                                    ? `${copies} ${copies === 1 ? "copy" : "copies"}`
                                    : `${copies} ${copies === 1 ? "copy" : "copies"} · ${elapsed} s`}
                            </TraceDescription>
                        </TraceLine>
                    </TraceCollapsibleTrigger>
                    <TraceCollapsibleContent>
                        <div className="space-y-1 text-sm">
                            <p>
                                One copy for you
                                {recipientCount > 0 && `, one for each of ${recipientCount} ${recipientCount === 1 ? "recipient" : "recipients"}`}
                                {createLink && " and one for the share link"}, each encrypted with its own public key.
                            </p>
                            {files.map((file, idx) => (
                                <p key={`${file.name}-${idx}`} className="flex min-w-0">
                                    <span className="truncate">{file.name}</span>
                                    <span className="shrink-0">
                                        : {formatBytes(file.size)} → {formatBytes(encryptedSize(file.size, optimized))} × {readers}
                                    </span>
                                </p>
                            ))}
                            <p>Stored in total: {formatBytes(storedBytes)}</p>
                        </div>
                    </TraceCollapsibleContent>
                </TraceCollapsible>
            </Trace>

            {phase === "failed" && (
                <div className="space-y-3">
                    <p className="text-sm text-destructive">{errorMessage}</p>
                    <Button variant="outline" className="w-full" onClick={onBack}>
                        Back to upload
                    </Button>
                </div>
            )}

            {phase === "encrypting" && (
                <p className="text-sm text-muted-foreground">
                    Your files are uploaded. You can close this window: encryption keeps going on the server, and the
                    batch shows as Encrypting in My files until it's done.
                </p>
            )}

            {(phase === "encrypting" || phase === "done") && result}

            {phase === "encrypting" && (
                <Button variant="outline" className="w-full" onClick={onClose}>
                    Close
                </Button>
            )}

            {phase === "done" && (
                <Button className="w-full" onClick={onClose}>
                    Done
                </Button>
            )}
        </div>
    );
}
