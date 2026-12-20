import { useEffect, useState } from "react";
import { Recycle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/firebase";
import PickupSummary from "../components/PickupSummary";
import PickupTimeline from "../components/PickupTimeline";
import WasteTags from "../components/WasteTags";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";

function History() {
    const { currentUser } = useAuth();
    const [pickups, setPickups] = useState(null);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "pickups"),
            where("userId", "==", currentUser.uid)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));

            // Latest first
            data.sort((a, b) => {
                const t1 = a.createdAt?.seconds || 0;
                const t2 = b.createdAt?.seconds || 0;
                return t2 - t1;
            });

            setPickups(data);
        });

        return () => unsubscribe();
    }, [currentUser]);

    return (
        <div className="space-y-8">
            <PageHeader title="Pickup history" />

            {!pickups ? (
                <SkeletonCard />
            ) : pickups.length === 0 ? (
                <EmptyState
                    icon={Recycle}
                    title="No pickups yet"
                    subtitle="Book your first one and follow it here."
                >
                    <Button to="/app/submit">Book a pickup</Button>
                </EmptyState>
            ) : (
                <ul className="grid items-start gap-5 md:grid-cols-2">
                    {pickups.map(pickup => (
                        <li key={pickup.id}>
                            <Card className="space-y-5">
                                <PickupSummary pickup={pickup} />
                                <div className="flex items-end justify-between gap-4">
                                    <WasteTags pickup={pickup} />
                                    {pickup.status === "completed" && (
                                        <p className="shrink-0 font-headline font-bold text-secondary tabular-nums">
                                            +{pickup.pointsEarned || 0} RePoints
                                        </p>
                                    )}
                                </div>
                                <PickupTimeline pickup={pickup} />
                            </Card>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default History;
