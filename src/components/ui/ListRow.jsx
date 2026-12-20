import IconTile from "./IconTile";

export default function ListRow({ icon, tone, title, meta, children, className = "" }) {
    return (
        <li className={`flex items-center gap-4 p-4 rounded-md bg-surface-container-lowest shadow-ambient ${className}`}>
            {icon && <IconTile icon={icon} tone={tone} />}
            <div className="flex-1 min-w-0">
                <p className="font-semibold break-words">{title}</p>
                {meta && <p className="mt-0.5 text-sm text-on-surface-variant break-words">{meta}</p>}
            </div>
            {children && <div className="shrink-0 text-right">{children}</div>}
        </li>
    );
}
