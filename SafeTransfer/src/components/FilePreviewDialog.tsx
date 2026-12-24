import {useEffect, useState} from "react";
import {Download} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription} from "@/components/ui/dialog.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {formatBytes} from "@/lib/formatBytes.ts";
import {getFileIcon} from "@/lib/getFileIcon.tsx";
import {getPreviewKind} from "@/lib/getPreviewKind.ts";
import {saveBlob} from "@/lib/saveBlob.ts";
import type {FileResponse} from "@/types/file.types.ts";

interface FilePreviewDialogProps {
    file: FileResponse | null;
    load: (file: FileResponse) => Promise<Blob | null>;
    onClose: () => void;
}

export function FilePreviewDialog({file, load, onClose}: FilePreviewDialogProps) {
    const [blob, setBlob] = useState<Blob | null>(null);
    const [url, setUrl] = useState<string | null>(null);
    const [text, setText] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    const kind = file ? getPreviewKind(file.fileName) : null;

    useEffect(() => {
        if (!file) return;
        let objectUrl: string | null = null;
        let cancelled = false;
        load(file).then(async (b) => {
            if (cancelled) return;
            if (!b) {
                setFailed(true);
                return;
            }
            setBlob(b);
            if (kind === 'text') setText(await b.text());
            else {
                objectUrl = URL.createObjectURL(kind === 'pdf' ? new Blob([b], {type: 'application/pdf'}) : b);
                setUrl(objectUrl);
            }
        }).catch(() => !cancelled && setFailed(true));
        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            setBlob(null);
            setUrl(null);
            setText(null);
            setFailed(false);
        };
    }, [file, kind, load]);

    return (
        <Dialog open={file !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-4xl gap-3">
                {file && (
                    <>
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 pr-8">
                                {getFileIcon(file.fileName, "size-4 shrink-0")}
                                <span className="truncate">{file.fileName}</span>
                            </DialogTitle>
                            <DialogDescription>{formatBytes(file.sizeBytes)} · Preview</DialogDescription>
                        </DialogHeader>

                        <div className="h-[65vh] rounded-lg border bg-muted overflow-hidden flex items-center justify-center">
                            {failed && (
                                <span className="text-destructive">Couldn't load a preview of this file.</span>
                            )}
                            {!blob && !failed && (
                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                    <Spinner/>
                                    <span>Decrypting…</span>
                                </div>
                            )}
                            {url && kind === 'image' && (
                                <img src={url} alt={file.fileName} className="max-h-full max-w-full object-contain"/>
                            )}
                            {url && kind === 'pdf' && (
                                <iframe src={url} title={file.fileName} className="size-full bg-white"/>
                            )}
                            {url && kind === 'video' && <video src={url} controls className="max-h-full max-w-full"/>}
                            {url && kind === 'audio' && <audio src={url} controls/>}
                            {text !== null && (
                                <pre className="size-full overflow-auto bg-card p-4 text-sm font-mono whitespace-pre-wrap">{text}</pre>
                            )}
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={onClose}>Close</Button>
                            <Button disabled={!blob} onClick={() => blob && saveBlob(blob, file.fileName)}>
                                <Download/>
                                Download
                            </Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
