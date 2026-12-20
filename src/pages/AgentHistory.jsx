import { useEffect, useState } from "react";
import { CircleCheck, Package, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
    collection,
    query,
    where,
    onSnapshot,
    orderBy
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import EmptyState from "../components/ui/EmptyState";
import ListRow from "../components/ui/ListRow";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SkeletonCard from "../components/ui/SkeletonCard";
import Stat from "../components/ui/Stat";
import { sumPoints } from "../config/points";
import { formatDay, formatTime, pickupMaterials, pickupWeight } from "../config/format";

function AgentHistory() {
    const { currentUser } = useAuth();
    const [completed, setCompleted] = useState(null);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "pickups"),
            where("assignedAgentId", "==", currentUser.uid),
            where("status", "==", "completed"),
            orderBy("completedAt", "desc")
        );

        const unsubscribe = onSnapshot(
            q,
            (snapshot) => {
                const data = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setCompleted(data);
            },
            (error) => {
                console.error("Agent history error:", error);
                setCompleted([]);
            }
        );

        return () => unsubscribe();
    }, [currentUser]);

    const days = new Map();
    completed?.forEach((p) => {
        const label = formatDay(p.completedAt);
        days.set(label, [...(days.get(label) || []), p]);
    });

    const today = days.get("Today") || [];

    return (
        <div className="space-y-8">
            <PageHeader title="Completed pickups" tabTitle="History" />

            <div className="grid grid-cols-2 gap-4">
                <Stat icon={Package} label="Pickups today" value={today.length} />
                <Stat icon={Sparkles} label="Points today" value={sumPoints(today)} />
            </div>

            {!completed ? (
                <SkeletonCard />
            ) : completed.length === 0 ? (
                <EmptyState
                    icon={CircleCheck}
                    title="No completed pickups"
                    subtitle="Pickups you verify are listed here by day."
                />
            ) : (
                [...days].map(([label, pickups]) => (
                    <Section key={label} title={label}>
                        <ul className="space-y-3">
                            {pickups.map((p) => (
                                <ListRow
                                    key={p.id}
                                    icon={CircleCheck}
                                    title={pickupMaterials(p)}
                                    meta={[formatTime(p.completedAt), `${pickupWeight(p)} kg`].filter(Boolean).join(", ")}
                                >
                                    <span className="font-headline font-bold text-secondary tabular-nums">
                                        +{p.pointsEarned || 0}
                                    </span>
                                    <span className="block text-xs text-on-surface-variant">points</span>
                                </ListRow>
                            ))}
                        </ul>
                    </Section>
                ))
            )}
        </div>
    );
}

export default AgentHistory;
