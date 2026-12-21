import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/* Native dialog: focus trap, Escape and the backdrop come from the browser.
   !m-auto keeps it centred when the parent uses space-y */
export default function Dialog({ title, onClose, children }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={(e) => e.target === ref.current && ref.current.close()}
            aria-labelledby="dialog-title"
            className="!m-auto w-[calc(100%-2rem)] max-w-lg max-h-[80dvh] p-0 rounded-xl bg-surface-container-lowest text-on-surface shadow-ambient backdrop:bg-black/60"
        >
            <div className="p-6">
                <div className="flex items-center justify-between gap-4 mb-4">
                    <h2 id="dialog-title" className="text-xl font-bold">{title}</h2>
                    <button
                        type="button"
                        onClick={() => ref.current.close()}
                        aria-label="Close"
                        className="grid place-items-center w-11 h-11 rounded-full hover:bg-surface-container-high transition-colors"
                    >
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    );
}
