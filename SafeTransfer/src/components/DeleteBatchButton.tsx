import {useState} from "react";
import {useNavigate} from "react-router-dom";
import {Trash2} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog.tsx";
import {useDeleteBatch} from "@/hooks/mutations/useDeleteBatch.ts";
import {isStillEncryptingError} from "@/lib/batchStatus.ts";
import type {BatchResponse} from "@/types/file.types.ts";

export function DeleteBatchButton({batch}: { batch: BatchResponse }) {
    const [isOpen, setIsOpen] = useState(false);
    const deleteBatch = useDeleteBatch();
    const navigate = useNavigate();
    const isEncrypting = batch.status === "Encrypting";
    const fileCount = batch.files.length;
    const hasShares = batch.recipients.length > 0;

    const close = () => {
        setIsOpen(false);
        deleteBatch.reset();
    };

    const handleDelete = () => {
        deleteBatch.mutate(batch.id, {
            onSuccess: () => navigate("/files", {replace: true}),
        });
    };

    return (
        <>
            <Button
                variant="outline"
                className="text-destructive"
                disabled={isEncrypting}
                title={isEncrypting ? "You can delete the batch once encryption is done." : undefined}
                onClick={() => setIsOpen(true)}
            >
                <Trash2/>
                Delete batch
            </Button>

            <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete “{batch.title}”?</DialogTitle>
                        <DialogDescription>
                            This permanently deletes {fileCount === 1 ? "its file" : `all ${fileCount} files`} and every
                            encrypted copy of {fileCount === 1 ? "it" : "them"}
                            {hasShares ? ". Recipients lose access" : ""}, and any share links stop working. This
                            can't be undone.
                        </DialogDescription>
                    </DialogHeader>
                    {deleteBatch.isError && (
                        <p className="text-sm text-destructive">
                            {isStillEncryptingError(deleteBatch.error)
                                ? "The files are still being encrypted. Try again once it's done."
                                : "Couldn't delete the batch. Please try again."}
                        </p>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={close} disabled={deleteBatch.isPending}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleteBatch.isPending}>
                            {deleteBatch.isPending ? <Spinner/> : <Trash2/>}
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
