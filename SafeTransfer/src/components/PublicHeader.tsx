import {Link} from "react-router-dom";
import {Button} from "@/components/ui/button.tsx";
import {useAuth} from "@/contexts/AuthContext.tsx";

export function PublicHeader() {
    const {isAuthenticated} = useAuth();

    return (
        <nav className="border-b border-border bg-card">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2">
                        <img src="/safetransfer-logo.svg" alt="SafeTransfer" className="h-8 w-auto"/>
                        <span className="font-semibold text-lg">SafeTransfer</span>
                    </Link>
                    <Button variant="ghost" nativeButton={false} render={<Link to={isAuthenticated ? "/files" : "/login"}/>}>
                        {isAuthenticated ? "My files" : "Sign in"}
                    </Button>
                </div>
            </div>
        </nav>
    );
}
