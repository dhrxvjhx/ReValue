import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Button from "./ui/Button";

function PWAInstall() {
    const [deferredPrompt, setDeferredPrompt] = useState(null);

    useEffect(() => {
        const handler = (e) => {
            e.preventDefault();
            setDeferredPrompt(e);

            toast("Install ReValue for better experience");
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
        <div className="fixed z-50 bottom-28 md:bottom-6 left-1/2 -translate-x-1/2 flex gap-4 items-center whitespace-nowrap pl-6 pr-2 py-2 rounded-full bg-surface-container-lowest/80 backdrop-blur-md shadow-ambient">
            <span className="text-sm font-medium">Install App</span>
            <Button onClick={handleInstall}>Install</Button>
        </div>
    );
}

export default PWAInstall;