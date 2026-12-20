import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
    subscribeToRecentPickups,
    getPickupCounts,
    countCompletedByAgent
} from "../firebase/pickupService";
import { getAgents, getLeaderboard, countUsers } from "../firebase/firestoreService";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid
} from "recharts";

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
    const [pickups, setPickups] = useState([]);
    const [stats, setStats] = useState(null);

    // Every change to a recent pickup also refreshes the totals
    useEffect(
        () =>
            subscribeToRecentPickups(RECENT, (data) => {
                setPickups(data);
                loadStats().then(setStats).catch((error) => {
                    console.error(error);
                    toast.error("Failed to load totals");
                });
            }),
        []
    );

    // 🔥 CHART DATA
    const typeMap = {};

    pickups.forEach(p => {
        p.items?.forEach(item => {
            if (!typeMap[item.type]) typeMap[item.type] = 0;
            typeMap[item.type] += Number(item.estimated || 0);
        });
    });

    const chartData = Object.keys(typeMap).map(key => ({
        type: key,
        weight: typeMap[key]
    }));

    return (
        <div className="space-y-8">

            <h2 className="text-2xl font-semibold">📊 Admin Dashboard</h2>

            {/* 🔥 STATS */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <Stat title="📦 Total" value={stats?.total ?? "–"} />
                <Stat title="✅ Completed" value={stats?.completed ?? "–"} />
                <Stat title="⏳ Pending" value={stats?.pending ?? "–"} />
                <Stat title="🚚 Assigned" value={stats?.assigned ?? "–"} />
                <Stat title="👥 Users" value={stats?.users ?? "–"} />
                <Stat title="🧑‍🔧 Agents" value={stats?.agents ?? "–"} />
            </div>

            {/* 🔥 CHART */}
            <Card title={`Waste Distribution (latest ${RECENT} pickups)`}>
                <div className="w-full h-[260px]">
                    <ResponsiveContainer>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                            <XAxis dataKey="type" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#020617",
                                    border: "1px solid #1f2937",
                                    borderRadius: "10px"
                                }}
                            />
                            <Bar dataKey="weight" fill="#22C55E" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            {/* 🔥 LOWER GRID */}
            <div className="grid md:grid-cols-2 gap-4">

                <Card title="🏆 Top Users">
                    {stats?.topUsers.map(u => (
                        <Row
                            key={u.id}
                            label={u.name || "Anonymous"}
                            value={`${u.totalPoints || 0} pts`}
                        />
                    ))}
                </Card>

                <Card title="🚚 Top Agents">
                    {stats?.topAgents.map(a => (
                        <Row
                            key={a.id}
                            label={a.name || a.email}
                            value={`${a.completed} completed`}
                        />
                    ))}
                </Card>

            </div>

        </div>
    );
}

/* 🔹 STAT */
function Stat({ title, value }) {
    return (
        <div className="bg-[#111827] border border-white/10 p-4 rounded-2xl shadow-md">
            <p className="text-xs text-gray-400">{title}</p>
            <p className="text-2xl font-semibold mt-2">{value}</p>
        </div>
    );
}

/* 🔹 CARD */
function Card({ title, children }) {
    return (
        <div className="bg-[#111827] border border-white/10 p-5 rounded-2xl shadow-md space-y-4">
            <h3 className="text-sm text-gray-400">{title}</h3>
            {children}
        </div>
    );
}

/* 🔹 ROW */
function Row({ label, value }) {
    return (
        <div className="flex justify-between text-sm py-1">
            <span className="font-medium">{label}</span>
            <span className="text-gray-400">{value}</span>
        </div>
    );
}

export default AdminOverview;