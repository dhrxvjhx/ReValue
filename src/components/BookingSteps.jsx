import { Check } from "lucide-react";

const STEPS = ["Waste", "Schedule", "Confirm"];

export default function BookingSteps({ current }) {
    return (
        <ol aria-label="Booking steps" className="flex max-w-md mx-auto">
            {STEPS.map((label, index) => {
                const step = index + 1;

                return (
                    <li
                        key={label}
                        aria-current={step === current ? "step" : undefined}
                        className="relative flex flex-1 flex-col items-center gap-2"
                    >
                        {index > 0 && (
                            <span
                                aria-hidden="true"
                                className={`absolute top-5 right-[calc(50%+1.75rem)] w-[calc(100%-3.5rem)] h-0.5 rounded-full ${step <= current ? "bg-secondary" : "bg-outline-variant"}`}
                            />
                        )}
                        <span
                            className={`grid place-items-center w-10 h-10 rounded-full font-headline font-bold ${step <= current
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container-highest text-on-surface-variant"
                                }`}
                        >
                            {step < current ? <Check size={18} aria-label="Done" /> : step}
                        </span>
                        <span className={`text-xs font-semibold ${step === current ? "" : "text-on-surface-variant"}`}>
                            {label}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
