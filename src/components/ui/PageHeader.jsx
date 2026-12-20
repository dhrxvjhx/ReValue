import { useTitle } from "../../config/useTitle";

/* The page's one h1. Also names the browser tab. */
export default function PageHeader({ title, tabTitle = title, children, action }) {
    useTitle(tabTitle);

    return (
        <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-3xl font-extrabold break-words">{title}</h1>
                {children && (
                    <p className="mt-2 max-w-prose text-on-surface-variant">{children}</p>
                )}
            </div>
            {action}
        </div>
    );
}
