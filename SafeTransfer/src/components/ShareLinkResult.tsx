import {Link2} from "lucide-react";
import {Field, FieldLabel} from "@/components/ui/field.tsx";
import {CopyLinkField} from "@/components/CopyLinkField.tsx";
import {buildShareUrl} from "@/lib/shareLink.ts";
import type {CreatedLinkResponse} from "@/types/link.types.ts";

export function ShareLinkResult({link}: { link: CreatedLinkResponse }) {
    return (
        <div className="flex flex-col gap-3">
            <Field>
                <FieldLabel htmlFor="share-link">Share link</FieldLabel>
                <CopyLinkField id="share-link" url={buildShareUrl(link.id, link.secret)}/>
            </Field>
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <Link2 className="size-4 shrink-0 mt-0.5"/>
                {link.hasPassword
                    ? "Send the password separately. You can copy this link again at any time from the batch page, and revoke it there."
                    : "You can copy this link again at any time from the batch page, and revoke it there."}
            </p>
        </div>
    );
}
