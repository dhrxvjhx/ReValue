import { useEffect, useState } from "react";
import { Gift, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getUser } from "../firebase/firestoreService";
import { setRewardSent, subscribeToAllRewards } from "../firebase/rewardService";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import IconTile from "../components/ui/IconTile";
import PageHeader from "../components/ui/PageHeader";
import Section from "../components/ui/Section";
import SkeletonCard from "../components/ui/SkeletonCard";
import { formatDate, plain } from "../config/format";

const RECENT = 10;
const seconds = (timestamp) => timestamp?.seconds || 0;

function AdminRewards() {
    const [rewards, setRewards] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => subscribeToAllRewards(setRewards, () => setFailed(true)), []);

    // Longest wait first; latest sent first
    const waiting = rewards
        ?.filter((r) => !r.sentAt)
        .sort((a, b) => seconds(a.createdAt) - seconds(b.createdAt));
    const sent = rewards
        ?.filter((r) => r.sentAt)
        .sort((a, b) => seconds(b.sentAt) - seconds(a.sentAt))
        .slice(0, RECENT);

    return (
        <div className="space-y-8">
            <PageHeader title="Rewards to send" tabTitle="Rewards">
                Email each student their reward, then mark it as sent. The app does not send the email for you.
            </PageHeader>

            {!rewards ? (
                <SkeletonCard failed={failed} what="rewards" />
            ) : (
                <>
                    <Section title={`Waiting (${waiting.length})`}>
                        {waiting.length === 0 ? (
                            <EmptyState
                                icon={Gift}
                                title="No rewards to send"
                                subtitle="A reward appears here as soon as a student redeems it."
                            />
                        ) : (
                            <ul className="grid items-start gap-5 md:grid-cols-2">
                                {waiting.map((r) => <RewardCard key={r.id} reward={r} />)}
                            </ul>
                        )}
                    </Section>

                    {sent.length > 0 && (
                        <Section title="Recently sent">
                            <ul className="grid items-start gap-5 md:grid-cols-2">
                                {sent.map((r) => <RewardCard key={r.id} reward={r} />)}
                            </ul>
                        </Section>
                    )}
                </>
            )}
        </div>
    );
}

function RewardCard({ reward }) {
    const { currentUser } = useAuth();
    // null while loading, {} when the student could not be read
    const [student, setStudent] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        getUser(reward.userId)
            .then((user) => setStudent(user || {}))
            .catch((err) => {
                console.error(err);
                setStudent({});
            });
    }, [reward.userId]);

    const name = plain(reward.name);

    const save = async (adminId) => {
        setSaving(true);

        try {
            await setRewardSent(reward.id, adminId);
            toast.success(adminId ? `${name} marked as sent` : `${name} is waiting again`);
        } catch (err) {
            console.error(err);
            toast.error("Could not save. Try again.");
            setSaving(false);
        }
    };

    return (
        <li className="min-w-0 p-6 space-y-5 rounded-xl bg-surface-container-lowest shadow-ambient">
            <div className="flex items-start gap-4">
                <IconTile icon={Gift} tone={reward.sentAt ? "muted" : undefined} />
                <div className="flex-1 min-w-0">
                    <h3 className="font-bold">{name}</h3>
                    <p className="mt-0.5 text-sm text-on-surface-variant">
                        Redeemed {formatDate(reward.createdAt)}
                        {reward.sentAt && `, sent ${formatDate(reward.sentAt)}`}
                    </p>
                    <p className="mt-3 font-semibold break-words">
                        {student ? student.name || "Unknown student" : "Loading…"}
                    </p>
                    {student && (
                        <p className="text-sm text-on-surface-variant break-words">
                            {student.email || "Could not load the email address"}
                        </p>
                    )}
                </div>
            </div>

            {reward.sentAt ? (
                <Button
                    variant="secondary"
                    onClick={() => save(null)}
                    disabled={saving}
                    aria-label={`Move back to waiting: ${name} for ${student?.name || "student"}`}
                    className="w-full min-h-12"
                >
                    Move back to waiting
                </Button>
            ) : (
                <div className="grid grid-cols-2 gap-3">
                    {student?.email && (
                        <Button
                            variant="secondary"
                            href={`mailto:${encodeURIComponent(student.email)}?subject=${encodeURIComponent(`Your ReValue reward: ${name}`)}`}
                            aria-label={`Email ${student.name || student.email}`}
                            className="min-h-12"
                        >
                            <Mail size={18} aria-hidden="true" />
                            Email
                        </Button>
                    )}
                    <Button
                        onClick={() => save(currentUser.uid)}
                        disabled={saving}
                        aria-label={`Mark as sent: ${name} for ${student?.name || "student"}`}
                        className="min-h-12 only:col-span-2"
                    >
                        {saving ? "Saving…" : "Mark as sent"}
                    </Button>
                </div>
            )}
        </li>
    );
}

export default AdminRewards;
