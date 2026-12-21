export default function ProgressBar({ value, label }) {
    const percent = Math.min(100, Math.max(0, Math.round(value) || 0));

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-3 rounded-full overflow-hidden bg-surface-container-high"
        >
            <div
                className="h-full rounded-full bg-progress transition-[width] duration-500 motion-reduce:transition-none"
                style={{ width: `${percent}%` }}
            />
        </div>
    );
}
