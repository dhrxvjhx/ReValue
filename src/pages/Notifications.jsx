import { useEffect, useState } from "react";
import { Bell, CircleCheck, Trash2, Truck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
    subscribeToNotifications,
    markNotificationAsRead
} from "../firebase/notificationService";
import { db } from "../firebase/firebase";
import { deleteDoc, doc } from "firebase/firestore";
import toast from "react-hot-toast";
import Button from "../components/ui/Button";
import Chip from "../components/ui/Chip";
import EmptyState from "../components/ui/EmptyState";
import ListRow from "../components/ui/ListRow";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";
import { formatDay, formatTime, plain } from "../config/format";

const ICONS = { assigned: Truck, completed: CircleCheck };

function Notifications() {
    const { currentUser } = useAuth();

    const [notifications, setNotifications] = useState(null);
    const [filter, setFilter] = useState("unread");
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!currentUser) return;

        return subscribeToNotifications(currentUser.uid, setNotifications, () => setFailed(true));
    }, [currentUser]);

    const filtered =
        filter === "unread"
            ? notifications?.filter((n) => !n.read)
            : notifications;

    const handleRead = async (id) => {
        try {
            await markNotificationAsRead(id);
        } catch (err) {
            console.error(err);
            toast.error("Could not mark as read. Try again.");
        }
    };

    const clearAll = async () => {
        if (!window.confirm("Delete all notifications? This cannot be undone.")) return;

        try {
            await Promise.all(
                notifications.map((n) => deleteDoc(doc(db, "notifications", n.id)))
            );
        } catch (err) {
            console.error(err);
            toast.error("Some notifications could not be deleted");
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Notifications"
                action={notifications?.length > 0 && (
                    <Button variant="danger" onClick={clearAll} className="shrink-0">
                        <Trash2 size={16} aria-hidden="true" />
                        Clear all
                    </Button>
                )}
            />

            <div role="group" aria-label="Filter" className="flex gap-2">
                <Chip active={filter === "unread"} onClick={() => setFilter("unread")}>Unread</Chip>
                <Chip active={filter === "all"} onClick={() => setFilter("all")}>All</Chip>
            </div>

            {!filtered ? (
                <SkeletonCard failed={failed} what="notifications" />
            ) : filtered.length === 0 ? (
                <EmptyState
                    icon={Bell}
                    title={filter === "unread" ? "You are all caught up" : "No notifications"}
                    subtitle="We tell you here when a pickup is assigned or completed."
                />
            ) : (
                <ul className="space-y-3">
                    {filtered.map((n) => (
                        <ListRow
                            key={n.id}
                            icon={ICONS[n.type] ?? Bell}
                            tone={n.read ? "muted" : "active"}
                            title={plain(n.title)}
                            meta={n.createdAt ? `${formatDay(n.createdAt)}, ${formatTime(n.createdAt)}` : "Just now"}
                        >
                            {!n.read && (
                                <Button
                                    variant="tertiary"
                                    onClick={() => handleRead(n.id)}
                                    aria-label={`Mark as read: ${plain(n.title)}`}
                                    className="!px-3"
                                >
                                    Mark read
                                </Button>
                            )}
                        </ListRow>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Notifications;
