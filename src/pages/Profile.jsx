import { useAuth } from "../context/AuthContext";
import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { Banknote, CircleCheck, Clock, Copy, Lock, LogOut, Recycle, Settings, Share2, Sparkles, TreeDeciduous, Truck } from "lucide-react";
import { getPickupCounts } from "../firebase/pickupService";
import { db } from "../firebase/firebase";
import { BADGES, getLevel } from "../config/gamification";
import { RUPEES_PER_POINT, sumPoints } from "../config/points";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Dialog from "../components/ui/Dialog";
import Hero from "../components/ui/Hero";
import PageHeader from "../components/ui/PageHeader";
import ProgressBar from "../components/ui/ProgressBar";
import Section from "../components/ui/Section";
import Stat from "../components/ui/Stat";

const ROLE_LABEL = { agent: "Pickup agent", admin: "Admin" };

function Profile() {
    const { currentUser, userData, logout } = useAuth();
    const [pickups, setPickups] = useState([]);
    const [counts, setCounts] = useState(null);
    const [showBadges, setShowBadges] = useState(false);

    const role = userData?.role || "user";

    useEffect(() => {
        if (!currentUser) return;

        if (role === "admin") {
            getPickupCounts().then(setCounts).catch((error) => {
                console.error(error);
                toast.error("Could not load the pickup counts");
            });
            return;
        }

        let q;

        if (role === "agent") {
            q = query(
                collection(db, "pickups"),
                where("assignedAgentId", "==", currentUser.uid)
            );
        } else {
            q = query(
                collection(db, "pickups"),
                where("userId", "==", currentUser.uid)
            );
        }

        return onSnapshot(q, (snap) => {
            setPickups(snap.docs.map(d => d.data()));
        });
    }, [currentUser, role]);

    const totalPoints = userData?.totalPoints || 0;
    const pickupCount = pickups.length;
    const completed = pickups.filter(p => p.status === "completed").length;
    const trees = Math.floor(totalPoints / 100);
    const level = getLevel(totalPoints);

    const badgeState = BADGES.map(b => ({
        ...b,
        unlocked: b.condition({
            pickups: pickupCount,
            points: totalPoints,
            trees,
        }),
    }));

    const copyCode = async () => {
        if (!userData?.referralCode) {
            toast.error("No code available");
            return;
        }

        try {
            await navigator.clipboard.writeText(userData.referralCode);
            toast.success("Code copied");
        } catch {
            toast.error("Could not copy. Select the code and copy it by hand.");
        }
    };

    const stats = {
        user: [
            { icon: Sparkles, label: "XP", value: totalPoints.toLocaleString() },
            { icon: Recycle, label: "Pickups", value: pickupCount },
            { icon: TreeDeciduous, label: "Trees", value: trees },
        ],
        agent: [
            { icon: Truck, label: "Assigned", value: pickupCount },
            { icon: CircleCheck, label: "Completed", value: completed },
            { icon: Banknote, label: "Earned", value: `₹${(sumPoints(pickups) * RUPEES_PER_POINT).toFixed(2)}` },
        ],
        admin: [
            { icon: Recycle, label: "Total", value: counts?.total ?? "–" },
            { icon: CircleCheck, label: "Completed", value: counts?.completed ?? "–" },
            { icon: Clock, label: "Open", value: counts ? counts.total - counts.completed : "–" },
        ],
    }[role];

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-center gap-5">
                <span
                    aria-hidden="true"
                    className="grid place-items-center shrink-0 w-24 h-24 rounded-full bg-cta text-white font-headline text-4xl font-extrabold"
                >
                    {(userData?.name || "R").charAt(0).toUpperCase()}
                </span>
                <div className="flex-1 min-w-40">
                    <PageHeader title={userData?.name || "Profile"} tabTitle="Profile">
                        {ROLE_LABEL[role] ?? `Level ${level.level}, ${level.title}`}
                    </PageHeader>
                </div>
                <Button to="/app/settings" variant="secondary">
                    <Settings size={18} aria-hidden="true" />
                    Settings
                </Button>
            </div>

            {role === "user" && (
                <Card>
                    <div className="flex items-baseline justify-between gap-4 mb-4">
                        <h2 className="text-lg font-bold">Next level</h2>
                        <p className="text-sm text-on-surface-variant tabular-nums">
                            <strong className="font-headline text-lg text-on-surface">{totalPoints.toLocaleString()}</strong>
                            {" "}/ {level.max.toLocaleString()} XP
                        </p>
                    </div>
                    <ProgressBar value={level.progress} label="Progress to the next level" />
                    <p className="mt-3 text-sm text-on-surface-variant">
                        {level.next
                            ? `Keep recycling to become ${level.next.title}.`
                            : "You are at the top level."}
                    </p>
                </Card>
            )}

            {/* Rupee amounts need a full row on phones */}
            <div className={`grid gap-3 ${role === "agent" ? "grid-cols-2 sm:grid-cols-3 [&>:last-child]:col-span-2 sm:[&>:last-child]:col-span-1" : "grid-cols-3"}`}>
                {stats?.map((stat) => <Stat key={stat.label} {...stat} />)}
            </div>

            {role === "user" && (
                <>
                    <Section
                        title="Badges"
                        action={<Button variant="tertiary" onClick={() => setShowBadges(true)}>View all</Button>}
                    >
                        <BadgeGrid badges={badgeState.slice(0, 4)} className="grid-cols-2 sm:grid-cols-4" />
                    </Section>

                    <Hero icon={Share2} tone="bg-hero">
                        <h2 className="text-xl font-bold">Invite a friend</h2>
                        <p className="mt-2 max-w-prose">
                            You get 50 RePoints when a friend signs up with your code, and they get 20.
                        </p>
                        <div className="flex items-center justify-between gap-4 max-w-sm mt-5 pl-6 pr-2 py-2 rounded-full bg-white/15">
                            <span className="font-headline font-bold tracking-wider select-all">
                                {userData?.referralCode || "No code yet"}
                            </span>
                            <Button variant="light" onClick={copyCode}>
                                <Copy size={16} aria-hidden="true" />
                                Copy
                            </Button>
                        </div>
                    </Hero>
                </>
            )}

            {showBadges && (
                <Dialog title="All badges" onClose={() => setShowBadges(false)}>
                    <BadgeGrid badges={badgeState} className="grid-cols-2 sm:grid-cols-3" />
                </Dialog>
            )}

            <Button variant="danger" onClick={logout} className="w-full min-h-12">
                <LogOut size={18} aria-hidden="true" />
                Log out
            </Button>
        </div>
    );
}

function BadgeGrid({ badges, className }) {
    return (
        <ul className={`grid gap-3 ${className}`}>
            {badges.map(({ id, icon: Icon, label, unlocked }) => (
                <li key={id} className="flex flex-col items-center gap-2 p-4 rounded-md bg-surface-container-low text-center">
                    <span
                        aria-hidden="true"
                        className={`grid place-items-center w-16 h-16 rounded-full ${unlocked
                            ? "bg-secondary-fixed text-on-secondary-fixed"
                            : "bg-surface-container-highest text-on-surface-variant"
                            }`}
                    >
                        {unlocked ? <Icon size={28} /> : <Lock size={24} />}
                    </span>
                    <span className="text-sm font-semibold">{label}</span>
                    <span className="text-xs text-on-surface-variant">{unlocked ? "Earned" : "Locked"}</span>
                </li>
            ))}
        </ul>
    );
}

export default Profile;
