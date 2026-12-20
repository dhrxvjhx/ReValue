import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NAV_ITEMS } from "../config/navigation";

function Sidebar() {
    const { userData } = useAuth();
    const items = NAV_ITEMS[userData?.role?.toLowerCase()?.trim()];

    if (!items) return null;

    return (
        <aside className="hidden md:block w-60 shrink-0 sticky top-0 h-[100dvh] px-4 py-6 bg-surface-container-low">
            <p className="px-4 mb-8 font-headline text-2xl font-extrabold tracking-tight text-primary">
                ReValue
            </p>

            <nav aria-label="Main" className="flex flex-col gap-2">
                {items.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end
                        className={({ isActive }) =>
                            `flex items-center gap-3 min-h-12 px-4 rounded-full text-sm font-semibold transition-colors ${isActive
                                ? "bg-secondary-container text-on-secondary-container"
                                : "text-on-surface-variant hover:bg-surface-container-high"
                            }`
                        }
                    >
                        <Icon size={20} aria-hidden="true" />
                        {label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;
