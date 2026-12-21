import { Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { subscribeToRewards } from "../firebase/rewardService";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ListRow from "../components/ui/ListRow";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";
import { formatDate, plain } from "../config/format";

function RewardHistory() {
    const { currentUser } = useAuth();

    const [history, setHistory] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!currentUser) return;

        return subscribeToRewards(currentUser.uid, setHistory, () => setFailed(true));
    }, [currentUser]);

    return (
        <div className="space-y-8">
            <PageHeader
                title="Redeemed rewards"
                action={<Button to="/app/rewards" variant="secondary" className="shrink-0">All rewards</Button>}
            >
                We send the details of each reward to <span className="break-words">{currentUser?.email}</span>.
            </PageHeader>

            {!history ? (
                <SkeletonCard failed={failed} what="rewards" />
            ) : history.length === 0 ? (
                <EmptyState
                    icon={Gift}
                    title="No rewards redeemed yet"
                    subtitle="Rewards you redeem with RePoints are listed here."
                />
            ) : (
                <ul className="space-y-3">
                    {[...history]
                        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
                        .map(item => (
                            <ListRow
                                key={item.id}
                                icon={Gift}
                                title={plain(item.name)}
                                meta={`${formatDate(item.createdAt)}${item.sentAt ? `, emailed ${formatDate(item.sentAt)}` : ""}`}
                            >
                                <span className="font-headline font-bold tabular-nums">−{item.cost}</span>
                                <span className="block text-xs text-on-surface-variant">RePoints</span>
                            </ListRow>
                        ))}
                </ul>
            )}
        </div>
    );
}

export default RewardHistory;
