import {useState} from "react";
import {ChevronDown, Gauge, ShieldCheck} from "lucide-react";
import {formatBytes} from "@/lib/formatBytes.ts";
import {encryptedSize} from "@/lib/encryptedSize.ts";
import {cn} from "cn";

interface SchemeInfo {
    optimized: boolean;
    name: string;
    icon: typeof Gauge;
    blockBytes: number;
    sizeRatio: string;
    encryptTime: string;
    failureRate: string;
    summary: string;
}

const SCHEMES: SchemeInfo[] = [
    {
        optimized: true,
        name: "Optimized Ring-LWE",
        icon: Gauge,
        blockBytes: 256,
        sizeRatio: "16× the original size",
        encryptTime: "≈ 10 s for a 5 MB file (about 2× faster)",
        failureRate: "≈ 10⁻⁸ for a 5 MB file",
        summary: "2 bits per coefficient. Smaller and faster. Default.",
    },
    {
        optimized: false,
        name: "Classic Ring-LWE",
        icon: ShieldCheck,
        blockBytes: 128,
        sizeRatio: "32× the original size",
        encryptTime: "≈ 20 s for a 5 MB file",
        failureRate: "≈ 10⁻⁴¹ for a 5 MB file",
        summary: "1 bit per coefficient. Twice the decoding margin.",
    },
];

interface EncryptionSchemeSelectorProps {
    optimized: boolean;
    onChange: (optimized: boolean) => void;
    files: File[];
    readerCount: number;
    disabled?: boolean;
}

export function EncryptionSchemeSelector({optimized, onChange, files, readerCount, disabled}: EncryptionSchemeSelectorProps) {
    const [expanded, setExpanded] = useState(false);
    const selected = SCHEMES.find((s) => s.optimized === optimized)!;

    const storedBytes = (opt: boolean) =>
        files.reduce((sum, f) => sum + encryptedSize(f.size, opt), 0) * readerCount;

    return (
        <div className="rounded-lg border">
            <button
                type="button"
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm"
                onClick={() => setExpanded((e) => !e)}
                aria-expanded={expanded}
            >
                <span>
                    <span className="font-medium">Advanced: encryption</span>
                    <span className="ml-2 text-muted-foreground">{selected.name}</span>
                </span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", expanded && "rotate-180")}/>
            </button>

            {expanded && (
                <div className="space-y-2 border-t p-3">
                    <div className="space-y-2" role="radiogroup" aria-label="Encryption scheme">
                    {SCHEMES.map((scheme) => {
                        const isSelected = scheme.optimized === optimized;
                        const Icon = scheme.icon;
                        return (
                            <button
                                key={scheme.name}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                disabled={disabled}
                                onClick={() => onChange(scheme.optimized)}
                                className={cn(
                                    "w-full rounded-md border p-3 text-left transition-colors disabled:opacity-60",
                                    isSelected ? "border-primary bg-primary/5" : "hover:border-primary/50"
                                )}
                            >
                                <div className="flex items-center gap-2">
                                    <span className={cn(
                                        "flex size-4 items-center justify-center rounded-full border",
                                        isSelected && "border-primary"
                                    )}>
                                        {isSelected && <span className="size-2 rounded-full bg-primary"/>}
                                    </span>
                                    <Icon className="size-4 text-muted-foreground"/>
                                    <span className="text-sm font-medium">{scheme.name}</span>
                                </div>
                                <p className="mt-1 text-sm text-muted-foreground">{scheme.summary}</p>
                                <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
                                    <dt className="text-muted-foreground">File size</dt>
                                    <dd>
                                        {scheme.sizeRatio}, per reader
                                        {files.length > 0 && ` (≈ ${formatBytes(storedBytes(scheme.optimized))} stored)`}
                                    </dd>
                                    <dt className="text-muted-foreground">Encryption time</dt>
                                    <dd>{scheme.encryptTime}</dd>
                                    <dt className="text-muted-foreground">Decryption failure</dt>
                                    <dd>{scheme.failureRate}</dd>
                                </dl>
                            </button>
                        );
                    })}
                    </div>
                    <p className="text-sm text-muted-foreground">
                        One encrypted copy is stored for you and for each recipient.
                    </p>
                </div>
            )}
        </div>
    );
}
