import type {ReactNode} from "react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {PublicFooter} from "@/components/PublicFooter.tsx";

interface LinkStatusLayoutProps {
    icon: ReactNode;
    title: string;
    description: string;
    children?: ReactNode;
}

export function LinkStatusLayout({icon, title, description, children}: LinkStatusLayoutProps) {
    return (
        <div className="min-h-dvh flex flex-col items-center justify-center gap-6 bg-background px-4 py-12">
            <div className="flex flex-row items-center gap-3">
                <img src="/safetransfer-logo.svg" alt="SafeTransfer" className="h-10 w-auto"/>
                <span className="text-xl font-semibold">SafeTransfer</span>
            </div>
            <Card className="w-full max-w-md">
                <CardHeader className="flex flex-col items-center gap-3 text-center">
                    <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                        {icon}
                    </div>
                    <CardTitle className="text-xl">{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                {children && <CardContent className="flex flex-col gap-4">{children}</CardContent>}
            </Card>
            <PublicFooter/>
        </div>
    );
}
