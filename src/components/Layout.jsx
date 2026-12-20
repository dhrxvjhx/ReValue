import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import BottomNav from "./BottomNav";
import Sidebar from "./Sidebar";
import NotificationBell from "./NotificationBell";
import PWAInstall from "./PWAInstall";

function Layout() {
    const location = useLocation();

    return (
        <div className="min-h-[100dvh] md:flex bg-surface text-on-surface">
            <PWAInstall />
            <Sidebar />

            <div className="flex-1 min-w-0">
                <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md">
                    <div className="flex justify-between items-center h-16 px-4 md:px-8 max-w-5xl mx-auto">
                        <p className="md:invisible font-headline text-xl font-extrabold tracking-tight text-primary">
                            ReValue
                        </p>
                        <NotificationBell />
                    </div>
                </header>

                <motion.main
                    key={location.pathname}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="px-4 md:px-8 pt-4 pb-32 md:pb-12 max-w-5xl mx-auto"
                >
                    <Outlet />
                </motion.main>
            </div>

            <BottomNav />
        </div>
    );
}

export default Layout;
