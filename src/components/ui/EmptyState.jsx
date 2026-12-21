import { Inbox } from "lucide-react";
import IconTile from "./IconTile";

export default function EmptyState({ icon = Inbox, title, subtitle, children }) {
    return (
        <div className="flex flex-col items-center px-6 py-10 rounded-xl bg-surface-container-low text-center">
            <IconTile icon={icon} tone="muted" />
            <p className="mt-4 font-semibold">{title}</p>
            <p className="mt-1 max-w-xs text-sm text-on-surface-variant">{subtitle}</p>
            {children && <div className="mt-5">{children}</div>}
        </div>
    );
}
