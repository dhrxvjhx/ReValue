import { Inbox } from "lucide-react";

function EmptyState({ title = "Nothing here yet", subtitle = "Try again later" }) {
    return (
        <div className="flex flex-col items-center justify-center py-10 text-center">

            <Inbox className="text-outline mb-3" size={28} aria-hidden="true" />

            <p className="text-sm font-semibold text-on-surface">
                {title}
            </p>

            <p className="text-sm text-on-surface-variant mt-1">
                {subtitle}
            </p>
        </div>
    );
}

export default EmptyState;