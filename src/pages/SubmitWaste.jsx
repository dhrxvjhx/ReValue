import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Gift } from "lucide-react";
import toast from "react-hot-toast";
import BookingSteps from "../components/BookingSteps";
import Button from "../components/ui/Button";
import Hero from "../components/ui/Hero";
import IconTile from "../components/ui/IconTile";
import PageHeader from "../components/ui/PageHeader";
import { calculatePoints } from "../config/points";
import { WASTE_TYPES } from "../config/waste";

function SubmitWaste() {
    const navigate = useNavigate();

    // Filled again when the user comes back from the schedule step
    const saved = useLocation().state?.items || [];

    const [weights, setWeights] = useState(() =>
        Object.fromEntries(saved.map(({ type, estimated }) => [type, estimated]))
    );

    const items = WASTE_TYPES
        .filter(({ type }) => Number(weights[type]) > 0)
        .map(({ type }) => ({ type, estimated: weights[type] }));

    const points = calculatePoints(items.map(({ estimated }) => ({ actual: estimated })));

    const handleNext = (e) => {
        e.preventDefault();

        if (items.length === 0) {
            toast.error("Enter a weight for at least one material");
            return;
        }

        // Keep the weights in this step's own history entry, so browser Back finds them
        navigate("/app/submit", { replace: true, state: { items } });
        navigate("/app/schedule", { state: { items } });
    };

    return (
        <form onSubmit={handleNext} className="space-y-8">
            <BookingSteps current={1} />

            <PageHeader title="What are you recycling?" tabTitle="New pickup">
                Enter a rough weight for each material you have. Leave the rest empty.
            </PageHeader>

            <div className="grid gap-4 md:grid-cols-2">
                {WASTE_TYPES.map(({ type, label, hint, icon }) => (
                    <label
                        key={type}
                        className={`flex items-center gap-4 p-5 rounded-xl shadow-ambient cursor-pointer transition-colors ${Number(weights[type]) > 0
                            ? "bg-secondary-container text-on-secondary-container"
                            : "bg-surface-container-lowest"
                            }`}
                    >
                        <IconTile icon={icon} />
                        <span className="flex-1 min-w-0">
                            <span className="block font-headline text-lg font-bold">{label}</span>
                            <span className="block text-sm">{hint}</span>
                        </span>
                        <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="any"
                            placeholder="0.0"
                            value={weights[type] ?? ""}
                            onChange={(e) => setWeights({ ...weights, [type]: e.target.value })}
                            className="w-20 min-h-12 px-3 rounded bg-surface-container-high text-center font-headline text-lg font-bold text-on-surface placeholder:text-on-surface-variant"
                        />
                        <span className="text-sm font-semibold">kg</span>
                    </label>
                ))}
            </div>

            <Hero icon={Gift} tone="bg-hero">
                <p className="font-medium">Estimated reward</p>
                <p role="status" className="mt-1 font-headline text-4xl font-extrabold tabular-nums">
                    {points} <span className="text-lg font-bold">RePoints</span>
                </p>
                <p className="mt-3 max-w-prose text-sm">
                    The agent weighs everything at your door. That weight decides your final RePoints.
                </p>
            </Hero>

            <Button type="submit" className="w-full min-h-14 !text-base">
                Continue to schedule
                <ArrowRight size={20} aria-hidden="true" />
            </Button>
        </form>
    );
}

export default SubmitWaste;
