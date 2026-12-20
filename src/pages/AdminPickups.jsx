import { useEffect, useState } from "react";
import { MapPin, Truck } from "lucide-react";
import { subscribeToRecentPickups } from "../firebase/pickupService";
import PickupSummary from "../components/PickupSummary";
import WasteTags from "../components/WasteTags";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";

const FILTERS = [
    { value: "all", label: "All" },
    { value: "pending", label: "Requested" },
    { value: "assigned", label: "Assigned" },
    { value: "completed", label: "Completed" },
];

function AdminPickups() {
    const [pickups, setPickups] = useState(null);
    const [filter, setFilter] = useState("all");
    const [failed, setFailed] = useState(false);

    useEffect(() => subscribeToRecentPickups(50, setPickups, () => setFailed(true)), []);

    const shown = pickups?.filter(p => filter === "all" || p.status === filter);

    return (
        <div className="space-y-6">
            <PageHeader title="Pickups">The latest 50 requests.</PageHeader>

            <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
                {FILTERS.map(({ value, label }) => (
                    <Chip key={value} active={filter === value} onClick={() => setFilter(value)}>
                        {label}
                    </Chip>
                ))}
            </div>

            {!shown ? (
                <SkeletonCard failed={failed} />
            ) : shown.length === 0 ? (
                <EmptyState
                    icon={Truck}
                    title="No pickups here"
                    subtitle="None of the latest 50 pickups has this status."
                />
            ) : (
                <ul className="grid items-start gap-5 md:grid-cols-2">
                    {shown.map(p => (
                        <li key={p.id}>
                            <Card className="space-y-4">
                                <PickupSummary pickup={p} />
                                <p className="flex items-start gap-2">
                                    <MapPin size={20} className="shrink-0 mt-0.5 text-secondary" aria-hidden="true" />
                                    {p.address || "No address"}
                                </p>
                                <WasteTags pickup={p} />
                            </Card>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default AdminPickups;
