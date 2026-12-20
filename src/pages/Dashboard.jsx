import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, History, Lightbulb, Leaf, Plus, Recycle, TreeDeciduous, CalendarClock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../firebase/firebase";
import PickupTimeline from "../components/PickupTimeline";
import PickupSummary from "../components/PickupSummary";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Hero from "../components/ui/Hero";
import IconTile from "../components/ui/IconTile";
import ListRow from "../components/ui/ListRow";
import PageHeader from "../components/ui/PageHeader";
import ProgressBar from "../components/ui/ProgressBar";
import Section from "../components/ui/Section";
import SkeletonCard from "../components/ui/SkeletonCard";
import Stat from "../components/ui/Stat";
import { getLevel } from "../config/gamification";
import { formatDate, pickupMaterials, pickupWeight } from "../config/format";
import { TIPS } from "../config/tips";

const SHORTCUTS = [
    { icon: Trophy, label: "Leaderboard", to: "/app/leaderboard" },
    { icon: History, label: "History", to: "/app/history" },
    { icon: Lightbulb, label: "Tips", to: "/app/tips" },
];

function Dashboard() {
    const now = new Date();
    const hour = now.getHours();

    const { currentUser, userData } = useAuth();

    // null until the first answer arrives
    const [pickups, setPickups] = useState(null);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "pickups"),
            where("userId", "==", currentUser.uid)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const data = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            setPickups(data);
        });

        return () => unsubscribe();
    }, [currentUser]);

    const totalPoints = userData?.totalPoints || 0;
    const availablePoints = totalPoints - (userData?.redeemedPoints || 0);
    const level = getLevel(totalPoints);
    const tip = TIPS[now.getDate() % TIPS.length];

    const greeting =
        hour < 12
            ? "Good morning"
            : hour < 18
                ? "Good afternoon"
                : "Good evening";

    const activePickup = pickups
        ?.filter(p => p.status !== "completed")
        .sort((a, b) => {
            const dateA = new Date(a.scheduledDate?.split("|")[0] || 0);
            const dateB = new Date(b.scheduledDate?.split("|")[0] || 0);
            return dateA - dateB;
        })[0];

    const completed = (pickups || [])
        .filter(p => p.status === "completed")
        .sort((a, b) => (b.completedAt?.seconds || 0) - (a.completedAt?.seconds || 0));

    const recycled = Math.round(completed.reduce((sum, p) => sum + pickupWeight(p), 0) * 10) / 10;

    return (
        <div className="space-y-8">
            <PageHeader title={`${greeting}, ${userData?.name || "there"}`} tabTitle="Home" />

            <div className="grid gap-4 md:grid-cols-5">
                <Hero icon={Leaf} className="md:col-span-3">
                    <p className="font-medium">Available balance</p>
                    <p className="mt-1 font-headline text-5xl font-extrabold tabular-nums">
                        {availablePoints.toLocaleString()}{" "}
                        <span className="text-xl font-bold">RePoints</span>
                    </p>
                    <div className="flex flex-wrap gap-3 mt-6">
                        <Button to="/app/submit" variant="light">
                            <Plus size={18} aria-hidden="true" />
                            New pickup
                        </Button>
                        <Button to="/app/rewards" variant="light">Redeem rewards</Button>
                    </div>
                </Hero>

                <Card className="md:col-span-2 flex flex-col justify-center">
                    <div className="flex items-baseline justify-between gap-4">
                        <h2 className="text-xl font-bold">{level.title}</h2>
                        <span className="font-headline font-bold text-secondary">Level {level.level}</span>
                    </div>
                    <p className="mt-2 mb-4 text-sm text-on-surface-variant">
                        {level.next
                            ? `${level.max - totalPoints} XP to become ${level.next.title}`
                            : "You are at the top level"}
                    </p>
                    <ProgressBar value={level.progress} label="Progress to the next level" />
                    <p className="mt-2 text-sm text-on-surface-variant tabular-nums">
                        {totalPoints.toLocaleString()} / {level.max.toLocaleString()} XP
                    </p>
                </Card>
            </div>

            <nav aria-label="Shortcuts" className="grid grid-cols-3 gap-3">
                {SHORTCUTS.map(({ icon, label, to }) => (
                    <Link
                        key={to}
                        to={to}
                        className="flex flex-col items-center gap-2 px-2 py-4 rounded-md bg-surface-container-low text-sm font-semibold hover:bg-surface-container-high transition-colors"
                    >
                        <IconTile icon={icon} />
                        {label}
                    </Link>
                ))}
            </nav>

            <div className="grid gap-8 md:grid-cols-2">
                <Section title="Next pickup">
                    {!pickups ? (
                        <SkeletonCard />
                    ) : !activePickup ? (
                        <EmptyState
                            icon={CalendarClock}
                            title="No upcoming pickups"
                            subtitle="Book one and an agent will collect your recyclables."
                        >
                            <Button to="/app/submit">Book a pickup</Button>
                        </EmptyState>
                    ) : (
                        <Card className="space-y-6">
                            <PickupSummary pickup={activePickup} />
                            <PickupTimeline pickup={activePickup} />
                        </Card>
                    )}
                </Section>

                <Section
                    title="Recent activity"
                    action={completed.length > 0 && (
                        <Button to="/app/history" variant="tertiary">View all</Button>
                    )}
                >
                    {!pickups ? (
                        <SkeletonCard />
                    ) : completed.length === 0 ? (
                        <EmptyState
                            icon={Recycle}
                            title="Nothing collected yet"
                            subtitle="Completed pickups and the RePoints they earned show up here."
                        />
                    ) : (
                        <ul className="space-y-3">
                            {completed.slice(0, 3).map(p => (
                                <ListRow
                                    key={p.id}
                                    icon={Recycle}
                                    title={pickupMaterials(p)}
                                    meta={`${formatDate(p.completedAt)}, ${pickupWeight(p)} kg`}
                                >
                                    <span className="font-headline font-bold text-secondary tabular-nums">
                                        +{p.pointsEarned || 0}
                                    </span>
                                    <span className="block text-xs text-on-surface-variant">RePoints</span>
                                </ListRow>
                            ))}
                        </ul>
                    )}
                </Section>
            </div>

            <Section title="Your impact">
                <div className="grid grid-cols-2 gap-4">
                    <Stat icon={Recycle} label="Waste recycled" value={pickups ? `${recycled} kg` : "–"} />
                    <Stat icon={TreeDeciduous} label="Trees earned" value={Math.floor(totalPoints / 100)} />
                </div>
            </Section>

            <Hero icon={Lightbulb} tone="bg-hero">
                <h2 className="text-xl font-bold">Tip of the day: {tip.title}</h2>
                <p className="mt-2 max-w-prose">{tip.content}</p>
            </Hero>
        </div>
    );
}

export default Dashboard;
