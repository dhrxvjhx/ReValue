import { Gift, History, Shirt, Ticket, TreePine } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { redeemRewardFirestore } from "../firebase/rewardService";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import Hero from "../components/ui/Hero";
import PageHeader from "../components/ui/PageHeader";
import ProgressBar from "../components/ui/ProgressBar";
import Section from "../components/ui/Section";
import { plain } from "../config/format";

// Keep names and prices the same as in firestore.rules
const REWARDS = [
    { id: 1, name: "₹50 Amazon Voucher", cost: 200, icon: Ticket },
    { id: 2, name: "Plant a Tree 🌳", cost: 300, icon: TreePine },
    { id: 3, name: "Eco T-Shirt", cost: 500, icon: Shirt },
];

function Rewards() {
    const { currentUser, userData } = useAuth();
    const [redeeming, setRedeeming] = useState(null);
    const [confirming, setConfirming] = useState(null);

    const availablePoints =
        (userData?.totalPoints || 0) - (userData?.redeemedPoints || 0);

    const handleRedeem = async (reward) => {
        if (!currentUser) return;

        setRedeeming(reward.id);

        try {
            await redeemRewardFirestore(currentUser.uid, reward);
            toast.success(`${plain(reward.name)} redeemed. Watch your email for it.`);
        } catch (err) {
            console.error(err);
            toast.error("Could not redeem. No points were taken.");
        } finally {
            setRedeeming(null);
        }
    };

    return (
        <div className="space-y-8">
            <PageHeader
                title="Rewards"
                action={
                    <Button to="/app/reward-history" variant="secondary">
                        <History size={18} aria-hidden="true" />
                        History
                    </Button>
                }
            />

            <Hero icon={Gift}>
                <p className="font-medium">Available balance</p>
                <p className="mt-1 font-headline text-5xl font-extrabold tabular-nums">
                    {availablePoints.toLocaleString()}{" "}
                    <span className="text-xl font-bold">RePoints</span>
                </p>
                <p className="mt-4 text-sm">Spending RePoints never lowers your level.</p>
            </Hero>

            <Section title="Available rewards">
                <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
                    {REWARDS.map((reward) => {
                        const name = plain(reward.name);
                        const missing = reward.cost - availablePoints;

                        return (
                            <li key={reward.id} className="flex flex-col overflow-hidden rounded-xl bg-surface-container-lowest shadow-ambient">
                                <div aria-hidden="true" className="grid place-items-center h-36 bg-secondary-container text-on-secondary-container">
                                    <reward.icon strokeWidth={1.25} className="w-16 h-16" />
                                </div>
                                <div className="flex flex-col flex-1 p-5">
                                    <h3 className="text-lg font-bold">{name}</h3>
                                    <p className="mt-1 mb-5 font-semibold text-secondary tabular-nums">
                                        {reward.cost} RePoints
                                    </p>
                                    <div className="mt-auto">
                                        {missing > 0 ? (
                                            <>
                                                <ProgressBar
                                                    value={(availablePoints / reward.cost) * 100}
                                                    label={`Progress to ${name}`}
                                                />
                                                <p className="mt-2 text-sm text-on-surface-variant">
                                                    {missing} more RePoints needed
                                                </p>
                                            </>
                                        ) : (
                                            <Button
                                                onClick={() => setConfirming(reward)}
                                                disabled={redeeming !== null}
                                                aria-label={`Redeem ${name}`}
                                                className="w-full"
                                            >
                                                {redeeming === reward.id ? "Redeeming…" : "Redeem"}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </Section>

            {confirming && (
                <ConfirmDialog
                    title={`Redeem ${plain(confirming.name)}?`}
                    confirmLabel="Redeem"
                    onConfirm={() => handleRedeem(confirming)}
                    onClose={() => setConfirming(null)}
                >
                    <p>
                        This costs {confirming.cost} RePoints. You will have{" "}
                        {(availablePoints - confirming.cost).toLocaleString()} left.
                    </p>
                    <p className="mt-2 break-words">
                        We send the details to <strong>{currentUser.email}</strong>.
                    </p>
                    <p className="mt-2 text-on-surface-variant">This cannot be undone.</p>
                </ConfirmDialog>
            )}
        </div>
    );
}

export default Rewards;
