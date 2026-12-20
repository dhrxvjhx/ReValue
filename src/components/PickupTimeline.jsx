export default function PickupTimeline({ status, pickup }) {
    const steps = [
        {
            key: "pending",
            label: "Requested",
            time: pickup?.createdAt,
        },
        {
            key: "assigned",
            label: "Assigned",
            time: pickup?.assignedAt || null,
        },
        {
            key: "completed",
            label: "Completed",
            time: pickup?.completedAt,
        },
    ];

    const currentIndex = steps.findIndex(s => s.key === status);

    const formatTime = (ts) => {
        if (!ts) return "";
        const date = ts.toDate ? ts.toDate() : new Date(ts);

        return date.toLocaleDateString([], { day: "numeric", month: "short" }) +
            " • " +
            date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    return (
        <div className="mt-4">

            <div className="relative flex justify-between items-start">

                {/* LINE */}
                <div className="absolute top-[6px] left-0 right-0 h-[2px] bg-surface-container-highest" />

                {/* ACTIVE LINE */}
                <div
                    className="absolute top-[6px] left-0 h-[2px] bg-secondary transition-all"
                    style={{
                        width: `${(currentIndex / (steps.length - 1)) * 100}%`,
                    }}
                />

                {steps.map((step, index) => {
                    const active = index <= currentIndex;

                    return (
                        <div key={step.key} className="flex flex-col items-center w-full">

                            {/* DOT */}
                            <div
                                className={`w-4 h-4 rounded-full z-10 transition 
                                ${active
                                        ? "bg-secondary"
                                        : "bg-surface-container-highest"
                                    }`}
                            />

                            {/* LABEL */}
                            <p className="text-xs mt-2 font-medium text-on-surface-variant">
                                {step.label}
                            </p>

                            {/* TIME */}
                            {active && step.time && (
                                <p className="text-[11px] text-on-surface-variant mt-1 text-center">
                                    {formatTime(step.time)}
                                </p>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}