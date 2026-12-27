import {TriangleAlert} from "lucide-react";
import {Badge} from "@/components/ui/badge.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import type {BatchStatus} from "@/types/file.types.ts";

export function BatchStatusBadge({status}: { status: BatchStatus }) {
    if (status === "Encrypting") {
        return (
            <Badge variant="secondary">
                <Spinner/>
                Encrypting…
            </Badge>
        );
    }
    if (status === "Failed") {
        return (
            <Badge variant="destructive">
                <TriangleAlert/>
                Encryption failed
            </Badge>
        );
    }
    return null;
}
