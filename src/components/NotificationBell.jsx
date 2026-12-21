import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { subscribeToNotifications } from "../firebase/notificationService";

function NotificationBell() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (!currentUser) return;

        const unsubscribe = subscribeToNotifications(
            currentUser.uid,
            setNotifications
        );

        return () => unsubscribe();
    }, [currentUser]);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <div className="relative">
            <button
                onClick={() => navigate("/app/notifications")}
                aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
                className="grid place-items-center w-11 h-11 rounded-full text-primary hover:bg-surface-container-high transition-colors"
            >
                <Bell size={22} aria-hidden="true" />
            </button>

            {unreadCount > 0 && (
                <span aria-hidden="true" className="absolute top-1 right-1 min-w-5 px-1 text-center text-xs font-semibold rounded-full bg-error-container text-on-error-container pointer-events-none">
                    {unreadCount}
                </span>
            )}
        </div>
    );
}

export default NotificationBell;