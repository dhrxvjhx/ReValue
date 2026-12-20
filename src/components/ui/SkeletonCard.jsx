export default function SkeletonCard() {
    return (
        <div className="bg-surface-container-lowest p-6 rounded-xl animate-pulse space-y-3">
            <div className="h-4 bg-surface-container-high rounded w-1/2"></div>
            <div className="h-3 bg-surface-container-high rounded w-3/4"></div>
            <div className="h-3 bg-surface-container-high rounded w-2/3"></div>
        </div>
    );
}