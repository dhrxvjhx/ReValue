import { CloudOff } from "lucide-react";
import Button from "./Button";
import EmptyState from "./EmptyState";

/* Stands in for a list that has not arrived: loading, or `failed` with a way to retry */
export default function SkeletonCard({ failed = false, what = "pickups" }) {
    if (failed) {
        return (
            <div role="alert">
                <EmptyState
                    icon={CloudOff}
                    title={`Could not load ${what}`}
                    subtitle="Check your connection and try again."
                >
                    <Button onClick={() => window.location.reload()}>Try again</Button>
                </EmptyState>
            </div>
        );
    }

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
