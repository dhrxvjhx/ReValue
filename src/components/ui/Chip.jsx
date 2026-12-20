export default function Chip({ active = false, className = "", ...props }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            className={`inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-full text-sm font-semibold transition-colors disabled:opacity-50 disabled:pointer-events-none disabled:line-through ${active
                ? "bg-secondary-fixed text-on-secondary-fixed"
                : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                } ${className}`}
            {...props}
        />
    );
}
