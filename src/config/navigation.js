import {
    LayoutGrid,
    CirclePlus,
    Gift,
    User,
    UserPlus,
    Truck,
    Banknote,
    ClipboardList,
    History,
} from "lucide-react";

const profile = { to: "/app/profile", icon: User, label: "Profile" };

export const NAV_ITEMS = {
    user: [
        { to: "/app/dashboard", icon: LayoutGrid, label: "Home" },
        { to: "/app/submit", icon: CirclePlus, label: "Pickup" },
        { to: "/app/rewards", icon: Gift, label: "Rewards" },
        profile,
    ],
    agent: [
        { to: "/app/agent", icon: ClipboardList, label: "Assigned" },
        { to: "/app/agent/history", icon: History, label: "History" },
        { to: "/app/agent/earnings", icon: Banknote, label: "Earnings" },
        profile,
    ],
    admin: [
        { to: "/app/admin/overview", icon: LayoutGrid, label: "Overview" },
        { to: "/app/admin/pickups", icon: Truck, label: "Pickups" },
        { to: "/app/admin", icon: UserPlus, label: "Assign" },
        { to: "/app/admin/rewards", icon: Gift, label: "Rewards" },
        profile,
    ],
};
