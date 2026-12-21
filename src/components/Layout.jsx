import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import BottomNav from "./BottomNav";
import Sidebar from "./Sidebar";
import Logo from "./Logo";
import NotificationBell from "./NotificationBell";
import PWAInstall from "./PWAInstall";
import SkeletonCard from "./ui/SkeletonCard";

const ROLE_SUFFIX = { agent: "Agent", admin: "Admin" };

function Layout() {
    const { pathname } = useLocation();
    const { userData } = useAuth();
    const suffix = ROLE_SUFFIX[userData?.role];

    // A new page starts at the top, like a normal page load
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <div className="min-h-[100dvh] md:flex">
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:top-3 focus:left-3 focus:px-5 focus:py-3 focus:rounded-full focus:bg-inverse-surface focus:text-inverse-on-surface"
            >
                Skip to content
            </a>
            <PWAInstall />
            <Sidebar suffix={suffix} />

            <div className="flex-1 min-w-0">
                <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md">
                    <div className="flex justify-between items-center h-16 px-4 md:px-8 max-w-5xl mx-auto">
                        <div className="md:invisible">
                            <Logo suffix={suffix} />
                        </div>
                        <NotificationBell />
                    </div>
                </header>

                <main
                    id="main"
                    key={pathname}
                    className="px-4 md:px-8 pt-4 pb-32 md:pb-12 max-w-5xl mx-auto animate-fade motion-safe:animate-enter"
                >
                    <Suspense fallback={<SkeletonCard />}>
                        <Outlet />
                    </Suspense>
                </main>
            </div>

            <BottomNav />
        </div>
    );
}

export default Layout;
