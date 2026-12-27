import {useCallback, useEffect, useState} from "react";
import {useDropzone} from "react-dropzone";
import {useQueryClient} from "@tanstack/react-query";
import {Link2, UploadCloud, Users, X} from "lucide-react";
import {
    Attachment, AttachmentAction, AttachmentActions,
    AttachmentContent,
    AttachmentDescription,
    AttachmentMedia,
    AttachmentTitle
} from "@/components/ui/attachment.tsx";
import {getFileIcon} from "@/lib/getFileIcon.tsx";
import {formatBytes} from "@/lib/formatBytes.ts";
import {Field, FieldDescription, FieldGroup, FieldLabel} from "@/components/ui/field.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Tabs, TabsList, TabsTrigger} from "@/components/ui/tabs.tsx";
import {Button} from "@/components/ui/button.tsx";
import {fileApi} from "@/api/file.api.ts";
import {batchApi} from "@/api/batch.api.ts";
import {queryKeys} from "@/hooks/queryKeys.ts";
import {getExpirationDate, formatExpirationDate, getExpirationISO} from "@/lib/expiration.ts";
import {RecipientSelector, type Recipient} from "@/components/RecipientSelector.tsx";
import {cn} from "cn";
import {isAxiosError} from "axios";
import {UploadTracker, type UploadPhase} from "@/components/UploadTracker.tsx";
import {EncryptionSchemeSelector} from "@/components/EncryptionSchemeSelector.tsx";
import {ShareLinkResult} from "@/components/ShareLinkResult.tsx";
import type {CreatedLinkResponse} from "@/types/link.types.ts";

interface FileUploaderProps {
    onSuccess?: () => void;
}

// "error" is a problem with the form (shown inline); "failed" is a failed upload (shown in the tracker).
type UploadState = "idle" | "uploading" | "encrypting" | "success" | "error" | "failed";
type ShareTab = "people" | "link";

// Matches MaxUploadBytes on the API's upload endpoint (whole request, all files together).
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const ENCRYPTION_POLL_MS = 3000;

export function FileUploader({onSuccess}: FileUploaderProps) {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [title, setTitle] = useState("");
    const [expirationDays, setExpirationDays] = useState("7");
    const [recipients, setRecipients] = useState<Recipient[]>([]);
    const [shareTab, setShareTab] = useState<ShareTab>("people");
    const createLink = shareTab === "link";
    const [linkPassword, setLinkPassword] = useState("");
    const [createdLink, setCreatedLink] = useState<CreatedLinkResponse | null>(null);
    const [optimized, setOptimized] = useState(true);
    const [uploadState, setUploadState] = useState<UploadState>("idle");
    const [uploadProgress, setUploadProgress] = useState(0);
    const [encryptStartedAt, setEncryptStartedAt] = useState<number | null>(null);
    const [encryptFinishedAt, setEncryptFinishedAt] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState("Upload failed. Please try again.");
    const [batchId, setBatchId] = useState<string | null>(null);
    const queryClient = useQueryClient();

    useEffect(() => {
        if (uploadState !== "encrypting" || !batchId) return;
        let cancelled = false;
        let timer: ReturnType<typeof setTimeout>;

        const check = async () => {
            const batch = await batchApi.getBatch(batchId).catch(() => null);
            if (cancelled) return;
            if (batch?.status === "Ready") {
                setEncryptFinishedAt(Date.now());
                setUploadState("success");
                await queryClient.invalidateQueries({queryKey: queryKeys.myBatches});
                return;
            }
            if (batch?.status === "Failed") {
                setErrorMessage("The server couldn't encrypt these files. Please upload them again.");
                setEncryptFinishedAt(Date.now());
                setUploadState("failed");
                await queryClient.invalidateQueries({queryKey: queryKeys.myBatches});
                return;
            }
            if (!cancelled) timer = setTimeout(check, ENCRYPTION_POLL_MS);
        };

        timer = setTimeout(check, ENCRYPTION_POLL_MS);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [uploadState, batchId, queryClient]);

    const resetTracker = () => {
        setUploadProgress(0);
        setEncryptStartedAt(null);
        setEncryptFinishedAt(null);
    };

    const finish = () => {
        setSelectedFiles([]);
        setTitle("");
        setExpirationDays("7");
        setRecipients([]);
        setShareTab("people");
        setLinkPassword("");
        setCreatedLink(null);
        setOptimized(true);
        setUploadState("idle");
        setBatchId(null);
        resetTracker();
        onSuccess?.();
    };

    const onDrop = useCallback((acceptedFiles: File[]) => {
        setSelectedFiles((prev) => [...prev, ...acceptedFiles]);
        if (acceptedFiles.length > 0) setUploadState((state) => (state === "error" ? "idle" : state));
    }, []);

    const {getRootProps, getInputProps, isDragActive} = useDropzone({
        onDrop,
        accept: {
            "application/pdf": [".pdf"],
            "text/plain": [".txt"],
            "application/zip": [".zip"],
            "application/x-zip-compressed": [".zip"],
            "application/x-compressed": [".zip"],
            "application/x-rar-compressed": [".rar"],
            "application/x-7z-compressed": [".7z"],
            "application/vnd.ms-excel": [".xls"],
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
            "application/msword": [".doc"],
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
            "image/jpeg": [".jpg", ".jpeg"],
            "image/png": [".png"],
            "image/gif": [".gif"],
            "image/webp": [".webp"],
            "image/svg+xml": [".svg"],
            "image/bmp": [".bmp"],
            "image/x-icon": [".ico"],
        },
        maxSize: MAX_UPLOAD_BYTES,
        onDropRejected: (rejections) => {
            const tooLarge = rejections.some((r) => r.errors.some((e) => e.code === "file-too-large"));
            setErrorMessage(tooLarge
                ? "Some files are larger than 25 MB and were not added."
                : "Some files have an unsupported type and were not added.");
            setUploadState("error");
        },
        multiple: true,
    });

    const removeFile = (index: number) => {
        setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0) return;

        const sharedRecipients = createLink ? [] : recipients;
        const recipientIds = sharedRecipients.filter((r) => r.id).map((r) => r.id!);
        const recipientEmails = sharedRecipients.filter((r) => r.isTemporary).map((r) => r.email);

        setUploadState("uploading");
        resetTracker();

        try {
            const batch = await fileApi.uploadFiles({
                data: {
                    files: selectedFiles,
                    title: title || "Untitled",
                    expiresAt: getExpirationISO(parseInt(expirationDays)),
                    recipientIds,
                    recipientEmails,
                    optimized,
                    createLink,
                    linkPassword: createLink ? linkPassword : undefined,
                },
                onProgress: setUploadProgress,
            });
            setEncryptStartedAt(Date.now());
            setCreatedLink(batch.link ?? null);
            setBatchId(batch.id);
            if (batch.status === "Ready") {
                setEncryptFinishedAt(Date.now());
                setUploadState("success");
            } else {
                setUploadState("encrypting");
            }
            await queryClient.invalidateQueries({queryKey: queryKeys.myBatches});
        } catch (error) {
            setErrorMessage(isAxiosError(error) && error.response?.status === 413
                ? "Files are too large. The limit is 25 MB in total."
                : "Upload failed. Please try again.");
            setUploadState("failed");
        }
    };

    const expirationDate = getExpirationDate(parseInt(expirationDays));
    const isUploading = uploadState === "uploading";
    const isError = uploadState === "error";
    const totalBytes = selectedFiles.reduce((sum, f) => sum + f.size, 0);
    const isOverLimit = totalBytes > MAX_UPLOAD_BYTES;

    if (uploadState === "uploading" || uploadState === "encrypting" || uploadState === "success" || uploadState === "failed") {
        const phase: UploadPhase =
            uploadState === "success" ? "done"
                : uploadState === "failed" ? "failed"
                    : uploadState === "encrypting" ? "encrypting" : "sending";
        return (
            <UploadTracker
                phase={phase}
                progress={uploadProgress}
                files={selectedFiles}
                recipientCount={createLink ? 0 : recipients.length}
                createLink={createLink}
                result={createdLink && <ShareLinkResult link={createdLink}/>}
                optimized={optimized}
                encryptStartedAt={encryptStartedAt}
                encryptFinishedAt={encryptFinishedAt}
                errorMessage={errorMessage}
                onBack={() => {
                    setUploadState("idle");
                    setBatchId(null);
                    resetTracker();
                }}
                onClose={finish}
            />
        );
    }

    return (
        <div className="space-y-4">
            <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-3 sm:p-5 text-center cursor-pointer transition-colors
          ${isDragActive ? "border-primary bg-primary/5" : "border-muted-foreground/20 hover:border-primary/50"}`}
            >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center justify-center gap-1 sm:gap-2">
                    <UploadCloud className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground"/>
                    <p className="text-sm font-medium">
                        {isDragActive ? "Drop documents here..." : "Drop files here, or click to browse"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        Supports PDFs, Word, Excel, images and archives, up to 25 MB in total
                    </p>
                </div>
            </div>

            {selectedFiles.length > 0 && (
                <div className="space-y-2 max-h-32 sm:max-h-56 overflow-y-auto pr-1">
                    {selectedFiles.map((file, idx) => (
                        <Attachment key={`${file.name}-${idx}`} state="done" size="sm" className="w-full">
                            <AttachmentMedia>
                                {getFileIcon(file.name)}
                            </AttachmentMedia>

                            <AttachmentContent>
                                <AttachmentTitle className="truncate">{file.name}</AttachmentTitle>
                                <AttachmentDescription>
                                    {formatBytes(file.size)}
                                </AttachmentDescription>
                            </AttachmentContent>

                            <AttachmentActions>
                                <AttachmentAction
                                    onClick={() => removeFile(idx)}
                                    aria-label={`Remove ${file.name}`}
                                    size="icon"
                                    variant="ghost"
                                    disabled={isUploading}
                                >
                                    <X className="h-4 w-4 text-muted-foreground hover:text-destructive"/>
                                </AttachmentAction>
                            </AttachmentActions>
                        </Attachment>
                    ))}
                </div>
            )}

            <FieldGroup>
                <Field>
                    <FieldLabel>Share with</FieldLabel>
                    <Tabs value={shareTab} onValueChange={(value) => setShareTab(value as ShareTab)}>
                        <TabsList className="w-full">
                            <TabsTrigger value="people" disabled={isUploading}>
                                <Users/>
                                People
                            </TabsTrigger>
                            <TabsTrigger value="link" disabled={isUploading}>
                                <Link2/>
                                Anyone with the link
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </Field>

                {shareTab === "people" && (
                    <Field>
                        <RecipientSelector
                            recipients={recipients}
                            onChange={setRecipients}
                        />
                    </Field>
                )}

                {shareTab === "link" && (
                    <Field>
                        <FieldLabel htmlFor="link-password">
                            Link password <span className="font-normal text-muted-foreground">(optional)</span>
                        </FieldLabel>
                        <Input
                            id="link-password"
                            type="password"
                            placeholder="Leave empty for no password"
                            value={linkPassword}
                            onChange={(e) => setLinkPassword(e.target.value)}
                            autoComplete="new-password"
                            disabled={isUploading}
                        />
                        <FieldDescription>
                            Anyone with the link can download the files until they expire. Send the password
                            separately from the link, for example by text message.
                        </FieldDescription>
                    </Field>
                )}

                <Field>
                    <FieldLabel>Title</FieldLabel>
                    <Input
                        placeholder="Holiday photos"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={isUploading}
                    />
                </Field>

                <Field>
                    <FieldLabel>Expires after</FieldLabel>
                    <Tabs value={expirationDays} onValueChange={setExpirationDays}>
                        <TabsList className="w-full">
                            <TabsTrigger value="1" disabled={isUploading}>1 day</TabsTrigger>
                            <TabsTrigger value="3" disabled={isUploading}>3 days</TabsTrigger>
                            <TabsTrigger value="7" disabled={isUploading}>7 days</TabsTrigger>
                            <TabsTrigger value="30" disabled={isUploading}>30 days</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <FieldDescription>
                        Files are deleted on {formatExpirationDate(expirationDate)}
                    </FieldDescription>
                </Field>

                <EncryptionSchemeSelector
                    optimized={optimized}
                    onChange={setOptimized}
                    files={selectedFiles}
                    readerCount={(createLink ? 1 : recipients.length) + 1}
                    disabled={isUploading}
                />
            </FieldGroup>

            {selectedFiles.length > 0 && (
                <p className={cn("text-sm", isOverLimit ? "text-destructive" : "text-muted-foreground")}>
                    {formatBytes(totalBytes)} of 25 MB
                    {isOverLimit && ". Remove some files to upload."}
                </p>
            )}

            {isError && (
                <p className="text-sm text-destructive">
                    {errorMessage}
                </p>
            )}

            <Button
                className="w-full"
                onClick={handleUpload}
                disabled={selectedFiles.length === 0 || isOverLimit || title.length === 0}
            >
                {createLink ? "Upload and create link" : "Upload"}
            </Button>
        </div>
    );
}
