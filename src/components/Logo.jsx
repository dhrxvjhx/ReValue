import { Leaf } from "lucide-react";

export default function Logo({ suffix = "", className = "text-primary" }) {
    return (
        <span className={`inline-flex items-center gap-2 font-headline text-xl font-extrabold tracking-tight ${className}`}>
            <Leaf size={22} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
            ReValue{suffix && <span className="font-semibold">{suffix}</span>}
        </span>
    );
}
