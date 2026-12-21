import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import toast from "react-hot-toast";
import { getLeaderboard } from "../firebase/firestoreService";
import { useAuth } from "../context/AuthContext";
import EmptyState from "../components/ui/EmptyState";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";

function Leaderboard() {
    const [users, setUsers] = useState(null);
    const { currentUser } = useAuth();

    useEffect(() => {
        getLeaderboard().then(setUsers).catch((err) => {
            console.error(err);
            toast.error("Could not load the leaderboard");
            setUsers([]);
        });
    }, []);

    return (
        <div className="space-y-8">
            <PageHeader title="Leaderboard">Ranked by XP earned since joining.</PageHeader>

            {!users ? (
                <SkeletonCard />
            ) : users.length === 0 ? (
                <EmptyState
                    icon={Trophy}
                    title="No one is ranked yet"
                    subtitle="Complete a pickup to take the first spot."
                />
            ) : (
                <ol className="space-y-3">
                    {users.map((user, index) => {
                        const isMe = user.id === currentUser?.uid;

                        return (
                            <li
                                key={user.id}
                                className={`flex items-center gap-4 p-4 rounded-md ${isMe
                                    ? "bg-secondary-container text-on-secondary-container"
                                    : "bg-surface-container-lowest shadow-ambient"
                                    }`}
                            >
                                <span
                                    className={`grid place-items-center shrink-0 w-11 h-11 rounded-full font-headline font-bold ${index < 3
                                        ? "bg-primary text-on-primary"
                                        : "bg-surface-container-high text-on-surface-variant"
                                        }`}
                                >
                                    {index + 1}
                                </span>
                                <span className="flex-1 min-w-0 font-semibold break-words">
                                    {user.name || "Anonymous"}{isMe && " (you)"}
                                </span>
                                <span className="font-headline font-bold tabular-nums">
                                    {(user.totalPoints || 0).toLocaleString()} XP
                                </span>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}

export default Leaderboard;
