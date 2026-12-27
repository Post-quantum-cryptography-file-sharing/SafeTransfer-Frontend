import {useState} from "react";
import {Lock, Plus, Trash2} from "lucide-react";
import {Badge} from "@/components/ui/badge.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Card, CardAction, CardContent, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {Field, FieldDescription, FieldLabel} from "@/components/ui/field.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Skeleton} from "@/components/ui/skeleton.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {CopyLinkField} from "@/components/CopyLinkField.tsx";
import {useBatchLinks} from "@/hooks/queries/useBatchLinks.ts";
import {useCreateLink} from "@/hooks/mutations/useCreateLink.ts";
import {useRevokeLink} from "@/hooks/mutations/useRevokeLink.ts";
import {buildShareUrl} from "@/lib/shareLink.ts";

const MAX_LINKS = 5;

export function BatchShareLinksCard({batchId, locked = false}: { batchId: string; locked?: boolean }) {
    const {data: links = [], isLoading} = useBatchLinks(batchId);
    const createLink = useCreateLink();
    const revokeLink = useRevokeLink();
    const [isCreating, setIsCreating] = useState(false);
    const [password, setPassword] = useState("");

    const closeForm = () => {
        setIsCreating(false);
        setPassword("");
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createLink.mutate(
            {batchId, data: {password: password || undefined}},
            {onSuccess: closeForm}
        );
    };

    return (
        <Card>
            <CardHeader className="border-b">
                <CardTitle className="font-semibold">Share link</CardTitle>
                {!isCreating && links.length < MAX_LINKS && (
                    <CardAction className="self-center">
                        <Button variant="outline" disabled={locked} onClick={() => setIsCreating(true)}>
                            <Plus/>
                            New link
                        </Button>
                    </CardAction>
                )}
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {isCreating && (
                    <form onSubmit={handleCreate} className="flex flex-col gap-3 rounded-lg border p-3">
                        <Field>
                            <FieldLabel htmlFor="new-link-password">
                                Password <span className="font-normal text-muted-foreground">(optional)</span>
                            </FieldLabel>
                            <Input
                                id="new-link-password"
                                type="password"
                                placeholder="Leave empty for no password"
                                autoComplete="new-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <FieldDescription>The link expires together with the files.</FieldDescription>
                        </Field>
                        {createLink.isError && (
                            <p className="text-sm text-destructive">Couldn't create the link. Please try again.</p>
                        )}
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="ghost" onClick={closeForm}>Cancel</Button>
                            <Button type="submit" disabled={createLink.isPending}>
                                {createLink.isPending && <Spinner/>}
                                Create link
                            </Button>
                        </div>
                    </form>
                )}

                {isLoading && <Skeleton className="h-8 w-full"/>}

                {!isLoading && links.length === 0 && !isCreating && (
                    <p className="text-sm text-muted-foreground">
                        No share link yet. Create one to let anyone with the link download these files.
                    </p>
                )}

                {links.map((link) => {
                    const isRevoking = revokeLink.isPending && revokeLink.variables?.linkId === link.id;

                    return (
                        <div key={link.id} className="flex flex-col gap-2">
                            {link.secret ? (
                                <CopyLinkField url={buildShareUrl(link.id, link.secret)}/>
                            ) : (
                                <p className="text-sm text-muted-foreground">This link can't be shown. Revoke it and create a new one.</p>
                            )}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap gap-2">
                                    {link.hasPassword && (
                                        <Badge variant="outline">
                                            <Lock/>
                                            Password protected
                                        </Badge>
                                    )}
                                </div>
                                <Button
                                    variant="ghost"
                                    className="text-destructive hover:text-destructive"
                                    disabled={locked || isRevoking}
                                    onClick={() => revokeLink.mutate({batchId, linkId: link.id})}
                                >
                                    {isRevoking ? <Spinner/> : <Trash2/>}
                                    Revoke
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}
