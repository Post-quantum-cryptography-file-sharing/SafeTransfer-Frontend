import {useState} from "react";
import {Link} from "react-router-dom";
import {KeyRound, Lock, Unlink} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Field, FieldError, FieldLabel} from "@/components/ui/field.tsx";
import {Spinner} from "@/components/ui/spinner.tsx";
import {LinkStatusLayout} from "@/components/link/LinkStatusLayout.tsx";

export function LinkLoading() {
    return (
        <div className="grid min-h-dvh place-content-center bg-background">
            <Spinner/>
        </div>
    );
}

interface LinkPasswordFormProps {
    isPending: boolean;
    isWrong: boolean;
    onSubmit: (password: string) => void;
}

export function LinkPasswordForm({isPending, isWrong, onSubmit}: LinkPasswordFormProps) {
    const [password, setPassword] = useState("");

    return (
        <LinkStatusLayout
            icon={<Lock className="size-5"/>}
            title="This link is password protected"
            description="Enter the password you were given with this link to see the files."
        >
            <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (password) onSubmit(password);
                }}
            >
                <Field data-invalid={isWrong || undefined}>
                    <FieldLabel htmlFor="link-password">Password</FieldLabel>
                    <Input
                        id="link-password"
                        type="password"
                        autoComplete="off"
                        className="py-5"
                        placeholder="••••••••"
                        autoFocus
                        value={password}
                        aria-invalid={isWrong || undefined}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    {isWrong && (
                        <FieldError>Wrong password. Check it with the person who sent you the link.</FieldError>
                    )}
                </Field>
                <Button type="submit" className="w-full p-5" disabled={!password || isPending}>
                    {isPending ? <Spinner/> : <Lock/>}
                    Unlock files
                </Button>
            </form>
        </LinkStatusLayout>
    );
}

export function LinkUnavailable() {
    return (
        <LinkStatusLayout
            icon={<Unlink className="size-5"/>}
            title="This link isn't available"
            description="The files can't be opened from this link. This usually means one of these:"
        >
            <ul className="list-disc rounded-lg bg-muted py-3 pr-4 pl-8 text-sm space-y-1">
                <li>it has expired</li>
                <li>the person who shared it revoked it</li>
                <li>it was copied incompletely or changed</li>
            </ul>
            <p className="text-sm text-muted-foreground text-center">
                Ask the person who sent it for a new link.
            </p>
            <Button variant="outline" className="w-full p-5" nativeButton={false} render={<Link to="/"/>}>
                Go to SafeTransfer
            </Button>
        </LinkStatusLayout>
    );
}

export function LinkIncomplete({linkId}: { linkId: string }) {
    return (
        <LinkStatusLayout
            icon={<KeyRound className="size-5"/>}
            title="This link is missing its key"
            description="The part after the # is the key that unlocks the files. Without it they can't be decrypted."
        >
            <code className="rounded-lg bg-muted p-3 font-mono text-xs break-all">
                {window.location.host}/s/{linkId}
                <span className="font-semibold text-destructive">#</span>
                <span className="ml-1 inline-block h-4 w-20 rounded-sm border border-dashed border-destructive align-middle"/>
            </code>
            <p className="text-sm text-muted-foreground text-center">
                Open the original message and copy the whole link, including everything after the #.
            </p>
        </LinkStatusLayout>
    );
}
