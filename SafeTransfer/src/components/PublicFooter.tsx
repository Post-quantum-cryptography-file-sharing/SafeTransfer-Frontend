import {Link} from "react-router-dom";

export function PublicFooter() {
    return (
        <p className="text-sm text-muted-foreground text-center">
            Want to send files securely?{' '}
            <Link to="/register" className="text-foreground underline underline-offset-4 hover:text-primary">
                Create a free account
            </Link>
        </p>
    );
}
