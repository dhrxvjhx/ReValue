import { useEffect, useState } from "react";
import toast from "react-hot-toast";

function PWAInstall() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);

            toast("Install ReValue for better experience 📱", {
                icon: "🚀",
            });
        };

        window.addEventListener("beforeinstallprompt", handler);

        return () => window.removeEventListener("beforeinstallprompt", handler);
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        await deferredPrompt.userChoice;

        setDeferredPrompt(null);
    };

    if (!deferredPrompt) return null;

    return (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-[#111827] px-4 py-2 rounded-xl flex gap-3 items-center shadow-lg">
            <span className="text-sm">Install App</span>
            <button
                onClick={handleInstall}
                className="bg-primary text-black px-3 py-1 rounded-lg text-sm"
            >
                Install
            </button>
        </div>
    );
}

export default PWAInstall;