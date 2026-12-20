export default function SkeletonCard() {
    return (
        <div role="status" className="p-6 rounded-xl bg-surface-container-lowest">
            <span className="sr-only">Loading</span>
            <div className="space-y-3 animate-pulse">
                <div className="h-4 w-1/2 rounded bg-surface-container-high" />
                <div className="h-3 w-3/4 rounded bg-surface-container-high" />
                <div className="h-3 w-2/3 rounded bg-surface-container-high" />
            </div>
        </div>
    );
}
