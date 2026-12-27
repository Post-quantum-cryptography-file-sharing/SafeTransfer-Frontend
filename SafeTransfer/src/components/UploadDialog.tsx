import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {FileUploader} from "@/components/FileUploader.tsx";

interface UploadDialogProps {
    isOpen: boolean;
    onClose: () => void;
}

export function UploadDialog({isOpen, onClose}: UploadDialogProps) {
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="grid-cols-[minmax(0,1fr)] sm:max-w-lg lg:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Upload Files</DialogTitle>
                    <DialogDescription>
                        Files are encrypted before they are stored. Only you and the people you share them with can open them.
                    </DialogDescription>
                </DialogHeader>
                <FileUploader onSuccess={onClose}/>
            </DialogContent>
        </Dialog>
    );
}
