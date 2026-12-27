import {useEffect, useState} from "react";
import {Check, Copy} from "lucide-react";
import {Input} from "@/components/ui/input.tsx";
import {Button} from "@/components/ui/button.tsx";

interface CopyLinkFieldProps {
    url: string;
    id?: string;
}

export function CopyLinkField({url, id}: CopyLinkFieldProps) {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(false), 2000);
        return () => clearTimeout(timer);
    }, [copied]);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(url);
        setCopied(true);
    };

    return (
        <div className="flex flex-col gap-2 sm:flex-row">
            <Input
                id={id}
                readOnly
                value={url}
                className="flex-1 min-w-0 font-mono text-xs bg-muted"
                onFocus={(e) => e.target.select()}
            />
            <Button variant={copied ? "outline" : "default"} onClick={handleCopy}>
                {copied ? <Check className="text-green-600"/> : <Copy/>}
                {copied ? "Copied" : "Copy link"}
            </Button>
        </div>
    );
}
