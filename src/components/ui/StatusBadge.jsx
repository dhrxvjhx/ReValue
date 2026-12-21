import { Clock, Truck, Check } from "lucide-react";

const STATUS = {
    pending: { label: "Requested", icon: Clock, style: "bg-surface-container-high text-on-surface-variant" },
    assigned: { label: "Assigned", icon: Truck, style: "bg-primary text-on-primary" },
    completed: { label: "Completed", icon: Check, style: "bg-secondary-container text-on-secondary-container" },
};

export default function StatusBadge({ status }) {
    const { label, icon: Icon, style } = STATUS[status] ?? STATUS.pending;

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${style}`}>
            <Icon size={14} aria-hidden="true" />
            {label}
        </span>
    );
}
