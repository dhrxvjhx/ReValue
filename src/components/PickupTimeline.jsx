import { Check } from "lucide-react";
import { formatDate, formatTime } from "../config/format";

const STEPS = [
    { key: "pending", label: "Requested", time: "createdAt" },
    { key: "assigned", label: "Assigned", time: "assignedAt" },
    { key: "completed", label: "Completed", time: "completedAt" },
];

export default function PickupTimeline({ pickup }) {
    const current = STEPS.findIndex((s) => s.key === pickup.status);

    return (
        <ol className="grid grid-cols-3">
            {STEPS.map(({ key, label, time }, index) => {
                const done = index <= current;

                return (
                    <li
                        key={key}
                        aria-current={index === current ? "step" : undefined}
                        className="relative flex flex-col items-center text-center"
                    >
                        {index > 0 && (
                            <span
                                aria-hidden="true"
                                className={`absolute top-[11px] right-1/2 w-full h-0.5 ${done ? "bg-secondary" : "bg-outline"}`}
                            />
                        )}
                        <span
                            aria-hidden="true"
                            className={`relative grid place-items-center w-6 h-6 rounded-full ${done ? "bg-secondary text-on-secondary" : "bg-outline"}`}
                        >
                            {done && <Check size={14} strokeWidth={3} />}
                        </span>
                        <span className={`mt-2 text-xs ${done ? "font-semibold" : "text-on-surface-variant"}`}>
                            {label}
                            {!done && <span className="sr-only"> (not yet)</span>}
                        </span>
                        {done && pickup[time] && (
                            <span className="text-xs text-on-surface-variant">
                                <span className="whitespace-nowrap">{formatDate(pickup[time])}</span>{" "}
                                <span className="whitespace-nowrap">{formatTime(pickup[time])}</span>
                            </span>
                        )}
                    </li>
                );
            })}
        </ol>
    );
}
