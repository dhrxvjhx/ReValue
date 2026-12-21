import { useEffect, useState } from "react";
import { CircleCheck, Clock, Recycle, Truck, UserCog, Users } from "lucide-react";
import toast from "react-hot-toast";
import {
    subscribeToOpenPickups,
    subscribeToRecentPickups,
    getPickupCounts,
    countCompletedByAgent
} from "../firebase/pickupService";
import { getAgents, getLeaderboard, countUsers } from "../firebase/firestoreService";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Hero from "../components/ui/Hero";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";
import Stat from "../components/ui/Stat";
import { newestOnly } from "../config/newest";

const RECENT = 200;

const loadStats = async () => {
    const [pickups, users, agents, topUsers] = await Promise.all([
        getPickupCounts(),
        countUsers("user"),
        getAgents(),
        getLeaderboard(),
    ]);

    const agentsWithCounts = await Promise.all(
        agents.map(async (agent) => ({
            ...agent,
            completed: await countCompletedByAgent(agent.id),
        }))
    );

    return {
        ...pickups,
        users,
        agents: agents.length,
        topUsers: topUsers.slice(0, 3),
        topAgents: agentsWithCounts
            .sort((a, b) => b.completed - a.completed)
            .slice(0, 3),
    };
};

function AdminOverview() {
    const [pickups, setPickups] = useState(null);
    const [failed, setFailed] = useState(false);
    const [stats, setStats] = useState(null);

    useEffect(() => {
        let active = true;
        const load = newestOnly();
        const fail = () => setFailed(true);

        const refresh = () =>
            load(loadStats(), (next) => active && setStats(next), (error) => {
                if (!active) return;
                console.error(error);
                toast.error("Failed to load totals");
            });

        // Every status change adds, moves or removes a pickup in the open set, however old the pickup is
        const stopOpen = subscribeToOpenPickups(refresh, fail);
        const stopRecent = subscribeToRecentPickups(RECENT, setPickups, fail);

        return () => {
            active = false;
            stopOpen();
            stopRecent();
        };
    }, []);

    const weightByType = {};

    pickups?.forEach(p => {
        p.items?.forEach(item => {
            weightByType[item.type] = (weightByType[item.type] || 0) + Number(item.estimated || 0);
        });
    });

    const materials = Object.entries(weightByType).sort(([, a], [, b]) => b - a);
    const heaviest = materials[0]?.[1] || 1;

    if (failed && !pickups) {
        return (
            <div className="space-y-8">
                <PageHeader title="Overview" />
                <SkeletonCard failed what="the overview" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <PageHeader title="Overview" />

            <Hero icon={Recycle} tone="bg-charcoal">
                <p className="font-medium">All pickups</p>
                <p className="mt-1 font-headline text-5xl font-extrabold tabular-nums">{stats?.total ?? "–"}</p>
                {stats?.pending > 0 && (
                    <Button to="/app/admin" variant="light" className="mt-6">
                        Assign {stats.pending} waiting
                    </Button>
                )}
            </Hero>

            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                <Stat icon={Clock} label="Requested" value={stats?.pending ?? "–"} />
                <Stat icon={Truck} label="Assigned" value={stats?.assigned ?? "–"} />
                <Stat icon={CircleCheck} label="Completed" value={stats?.completed ?? "–"} />
                <Stat icon={Users} label="Students" value={stats?.users ?? "–"} />
                <Stat icon={UserCog} label="Agents" value={stats?.agents ?? "–"} />
            </div>

            <Card>
                <h2 className="text-lg font-bold">Waste by material</h2>
                <p className="mt-1 text-sm text-on-surface-variant">
                    Estimated kg in the latest {RECENT} pickups
                </p>
                {!pickups ? (
                    <p className="mt-6 text-on-surface-variant">Loading…</p>
                ) : materials.length === 0 ? (
                    <p className="mt-6 text-on-surface-variant">No pickups yet</p>
                ) : (
                    <ul className="mt-6 space-y-5">
                        {materials.map(([type, weight]) => (
                            <li key={type}>
                                <div className="flex justify-between gap-4 mb-2">
                                    <span className="font-semibold capitalize">{type}</span>
                                    <span className="font-headline font-bold tabular-nums">
                                        {Math.round(weight * 10) / 10} kg
                                    </span>
                                </div>
                                <div aria-hidden="true" className="h-3 rounded-full overflow-hidden bg-surface-container-high">
                                    <div
                                        className="h-full rounded-full bg-secondary"
                                        style={{ width: `${(weight / heaviest) * 100}%` }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            <div className="grid gap-5 md:grid-cols-2">
                <Ranking
                    title="Top agents"
                    rows={stats?.topAgents.map(a => ({
                        id: a.id,
                        name: a.name || a.email,
                        value: `${a.completed} completed`,
                    }))}
                />
                <Ranking
                    title="Top students"
                    rows={stats?.topUsers.map(u => ({
                        id: u.id,
                        name: u.name || "Anonymous",
                        value: `${u.totalPoints || 0} XP`,
                    }))}
                />
            </div>
        </div>
    );
}

function Ranking({ title, rows }) {
    return (
        <Card>
            <h2 className="mb-4 text-lg font-bold">{title}</h2>
            {rows?.length === 0 && <p className="text-on-surface-variant">No one yet</p>}
            <ol className="space-y-4">
                {rows?.map(({ id, name, value }, index) => (
                    <li key={id} className="flex items-center gap-4">
                        <span className="grid place-items-center shrink-0 w-10 h-10 rounded-full bg-surface-container-high font-headline font-bold">
                            {index + 1}
                        </span>
                        <span className="flex-1 min-w-0 font-semibold break-words">{name}</span>
                        <span className="text-sm text-on-surface-variant tabular-nums">{value}</span>
                    </li>
                ))}
            </ol>
        </Card>
    );
}

export default AdminOverview;
