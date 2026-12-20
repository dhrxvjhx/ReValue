import Button from "./Button";
import Dialog from "./Dialog";

/* Both buttons submit the native dialog form, which closes it and gives focus back */
export default function ConfirmDialog({ title, confirmLabel, cancelLabel = "Cancel", onConfirm, onClose, children }) {
    return (
        <Dialog title={title} onClose={onClose}>
            <form method="dialog">
                {children}
                <div className="flex flex-wrap gap-3 mt-6">
                    <Button type="submit" variant="secondary" className="flex-1 min-h-12">{cancelLabel}</Button>
                    <Button type="submit" onClick={onConfirm} className="flex-1 min-h-12">{confirmLabel}</Button>
                </div>
            </form>
        </Dialog>
    );
}
