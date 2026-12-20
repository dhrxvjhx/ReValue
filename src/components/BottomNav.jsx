import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NAV_ITEMS } from "../config/navigation";

function BottomNav() {
    const { userData } = useAuth();
    const items = NAV_ITEMS[userData?.role?.toLowerCase()?.trim()];

    if (!items) return null;

    return (
        <nav
            aria-label="Main"
            className="md:hidden fixed bottom-0 inset-x-0 z-50 flex justify-around gap-1 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] rounded-t-xl bg-surface/80 backdrop-blur-md shadow-ambient"
        >
            {items.map(({ to, icon: Icon, label }) => (
                <NavLink
                    key={to}
                    to={to}
                    end
                    className={({ isActive }) =>
                        `flex flex-1 flex-col items-center justify-center min-h-12 rounded-full transition-colors ${isActive
                            ? "bg-secondary-container text-on-secondary-container"
                            : "text-on-surface-variant hover:bg-surface-container-high"
                        }`
                    }
                >
                    <Icon size={20} aria-hidden="true" />
                    <span className="text-[11px] font-semibold mt-0.5">{label}</span>
                </NavLink>
            ))}
        </nav>
    );
}

export default BottomNav;
