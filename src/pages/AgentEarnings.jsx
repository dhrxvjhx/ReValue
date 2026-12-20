import { useEffect, useState } from "react";
import { Banknote, Package, Sparkles, TrendingUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
    collection,
    query,
    where,
    onSnapshot
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Hero from "../components/ui/Hero";
import ListRow from "../components/ui/ListRow";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SkeletonCard from "../components/ui/SkeletonCard";
import Stat from "../components/ui/Stat";
import { formatDate, pickupMaterials } from "../config/format";
import { RUPEES_PER_POINT, sumPoints, pointsByWeek } from "../config/points";

const rupees = (points) => `₹${(points * RUPEES_PER_POINT).toFixed(2)}`;

function AgentEarnings() {
    const { currentUser } = useAuth();
    const [pickups, setPickups] = useState(null);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "pickups"),
            where("assignedAgentId", "==", currentUser.uid),
            where("status", "==", "completed")
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setPickups(data);
        });

        return () => unsubscribe();
    }, [currentUser]);

    const completed = [...(pickups || [])].sort(
        (a, b) => (b.completedAt?.seconds || 0) - (a.completedAt?.seconds || 0)
    );
    const totalPoints = sumPoints(completed);
    const totalPickups = completed.length;
    const avgPoints = totalPickups ? Math.round(totalPoints / totalPickups) : 0;

    const weeklyData = pointsByWeek(completed);
    const maxPoints = Math.max(...weeklyData.map((w) => w.points), 1);

    return (
        <div className="space-y-8">
            <PageHeader title="Earnings" />

            <Hero icon={Banknote}>
                <p className="font-medium">Total earnings</p>
                <p className="mt-1 font-headline text-5xl font-extrabold tabular-nums">{rupees(totalPoints)}</p>
                <p className="mt-4 text-sm">₹{RUPEES_PER_POINT.toFixed(2)} for every point you verify</p>
            </Hero>

            <div className="grid grid-cols-3 gap-3">
                <Stat icon={Package} label="Pickups" value={totalPickups} />
                <Stat icon={Sparkles} label="Points" value={totalPoints} />
                <Stat icon={TrendingUp} label="Average" value={avgPoints} />
            </div>

            {!pickups ? (
                <SkeletonCard />
            ) : completed.length === 0 ? (
                <EmptyState
                    icon={Banknote}
                    title="No earnings yet"
                    subtitle="Complete a pickup and what you earned shows up here."
                />
            ) : (
                <>
                    <Section title="Points per week">
                        <Card>
                            <ul className="flex items-end justify-around gap-2 h-48">
                                {weeklyData.map(({ start, points }) => (
                                    <li key={start.getTime()} className="flex flex-1 flex-col items-center justify-end gap-2 h-full">
                                        <span className="text-sm font-semibold tabular-nums">{points}</span>
                                        <span
                                            aria-hidden="true"
                                            className="w-8 rounded-t bg-secondary"
                                            style={{ height: `${(points / maxPoints) * 70}%`, minHeight: 4 }}
                                        />
                                        <span className="text-xs text-on-surface-variant">
                                            <span className="sr-only">points in the week of </span>
                                            {start.toLocaleDateString([], { day: "numeric", month: "short" })}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </Card>
                    </Section>

                    <Section title="Per pickup">
                        <ul className="space-y-3">
                            {completed.map(p => (
                                <ListRow
                                    key={p.id}
                                    icon={Banknote}
                                    title={pickupMaterials(p)}
                                    meta={[formatDate(p.completedAt), `${p.pointsEarned || 0} points`].filter(Boolean).join(", ")}
                                >
                                    <span className="font-headline text-lg font-bold text-secondary tabular-nums">
                                        {rupees(p.pointsEarned || 0)}
                                    </span>
                                </ListRow>
                            ))}
                        </ul>
                    </Section>
                </>
            )}
        </div>
    );
}

export default AgentEarnings;
