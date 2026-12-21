import { useEffect, useState } from "react";
import { Camera, ClipboardCheck, ClipboardList, MapPin, Navigation } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
    collection,
    query,
    where
} from "firebase/firestore";
import { db } from "../firebase/firebase";
import { subscribe } from "../firebase/subscribe";
import { completePickup } from "../firebase/pickupService";
import toast from "react-hot-toast";
import PickupSummary from "../components/PickupSummary";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import EmptyState from "../components/ui/EmptyState";
import Hero from "../components/ui/Hero";
import Input from "../components/ui/Input";
import PageHeader from "../components/ui/PageHeader";
import SkeletonCard from "../components/ui/SkeletonCard";
import { bySchedule } from "../config/format";
import { calculatePoints, isFarOff } from "../config/points";

function AgentDashboard() {
    const { currentUser } = useAuth();
    const [assignedPickups, setAssignedPickups] = useState(null);
    const [loadingId, setLoadingId] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!currentUser) return;

        const q = query(
            collection(db, "pickups"),
            where("assignedAgentId", "==", currentUser.uid),
            where("status", "==", "assigned")
        );

        return subscribe(
            q,
            // Next stop first
            (data) => setAssignedPickups(data.sort(bySchedule)),
            () => setFailed(true)
        );
    }, [currentUser]);

    const handleComplete = async (pickup, weights, proofFile) => {
        try {
            setLoadingId(pickup.id);

            const points = await completePickup(pickup, weights, proofFile, currentUser.uid);

            toast.success(`Pickup completed, ${points} RePoints awarded`);
        } catch (err) {
            console.error(err);
            toast.error("Failed to complete pickup. Nothing was saved, try again.");
        } finally {
            setLoadingId(null);
        }
    };

    return (
        <div className="space-y-8">
            <PageHeader title="Assigned pickups" />

            {!assignedPickups ? (
                <SkeletonCard failed={failed} />
            ) : assignedPickups.length === 0 ? (
                <EmptyState
                    icon={ClipboardList}
                    title="No pickups assigned"
                    subtitle="New pickups appear here as soon as an admin assigns them."
                />
            ) : (
                <>
                    <Hero icon={ClipboardList}>
                        <p className="font-headline text-5xl font-extrabold tabular-nums">{assignedPickups.length}</p>
                        <p className="mt-1 font-medium">
                            {assignedPickups.length === 1 ? "pickup to collect" : "pickups to collect"}
                        </p>
                    </Hero>

                    <ul className="grid items-start gap-5 md:grid-cols-2">
                        {assignedPickups.map(p => (
                            <li key={p.id}>
                                <PickupCard
                                    pickup={p}
                                    onComplete={handleComplete}
                                    loading={loadingId === p.id}
                                />
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </div>
    );
}

function PickupCard({ pickup, onComplete, loading }) {
    const [open, setOpen] = useState(false);
    const [weights, setWeights] = useState(
        pickup.items?.map(i => ({
            type: i.type,
            estimated: i.estimated,
            actual: ""
        })) || []
    );

    const [proofFile, setProofFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [confirming, setConfirming] = useState(false);

    // Free the previous preview when the photo changes or the card goes away
    useEffect(() => () => imagePreview && URL.revokeObjectURL(imagePreview), [imagePreview]);

    const points = calculatePoints(weights);
    const kg = Math.round(weights.reduce((sum, w) => sum + Number(w.actual || 0), 0) * 10) / 10;
    const farOff = weights.filter((w) => isFarOff(w.estimated, w.actual));

    const handleChange = (index, value) =>
        setWeights(weights.map((w, i) => (i === index ? { ...w, actual: value } : w)));

    const handleImage = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setProofFile(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (weights.some(w => !(Number(w.actual) > 0))) {
            toast.error("Enter valid weights for all items");
            return;
        }

        if (farOff.length > 0) {
            setConfirming(true);
            return;
        }

        onComplete(pickup, weights, proofFile);
    };

    const formId = `verify-${pickup.id}`;

    return (
        <Card className="space-y-5">
            <PickupSummary pickup={pickup} />

            <p className="flex items-start gap-2 font-medium">
                <MapPin size={20} className="shrink-0 mt-0.5 text-secondary" aria-hidden="true" />
                {pickup.address || "No address"}
            </p>

            <div className="grid grid-cols-2 gap-3">
                <Button
                    variant="secondary"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pickup.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-12"
                >
                    <Navigation size={18} aria-hidden="true" />
                    Navigate
                </Button>
                <Button
                    variant={open ? "secondary" : "primary"}
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    aria-controls={formId}
                    className="min-h-12"
                >
                    <ClipboardCheck size={18} aria-hidden="true" />
                    {open ? "Close" : "Verify"}
                </Button>
            </div>

            <form id={formId} hidden={!open} onSubmit={handleSubmit} className="space-y-5">
                {weights.map((w, i) => (
                    <Input
                        key={i}
                        label={`${w.type.charAt(0).toUpperCase()}${w.type.slice(1)} weight (kg)`}
                        hint={`Student's estimate: ${w.estimated} kg`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        value={w.actual}
                        onChange={(e) => handleChange(i, e.target.value)}
                    />
                ))}

                <label className="relative grid place-items-center min-h-32 p-4 rounded-md bg-surface-container-high text-center cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-secondary">
                    {imagePreview && (
                        <img
                            src={imagePreview}
                            alt="Proof you selected"
                            className="h-32 mb-3 rounded object-cover"
                        />
                    )}
                    <span className="inline-flex items-center gap-2 font-semibold">
                        <Camera size={20} aria-hidden="true" />
                        {imagePreview ? "Change photo" : "Add a proof photo"}
                    </span>
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleImage}
                        className="sr-only"
                    />
                </label>

                <p role="status" className="flex items-baseline justify-between gap-4 font-semibold">
                    Total {kg} kg
                    <span className="font-headline text-lg font-bold text-secondary tabular-nums">
                        {points.toLocaleString()} RePoints
                    </span>
                </p>

                <Button type="submit" disabled={loading} className="w-full min-h-14 !text-base">
                    {loading ? "Completing…" : "Mark as completed"}
                </Button>
            </form>

            {confirming && (
                <ConfirmDialog
                    title="Is this weight right?"
                    cancelLabel="Check again"
                    confirmLabel="Yes, complete"
                    onConfirm={() => onComplete(pickup, weights, proofFile)}
                    onClose={() => setConfirming(false)}
                >
                    <ul className="space-y-1">
                        {farOff.map((w) => (
                            <li key={w.type}>
                                <strong><span className="capitalize">{w.type}</span>: {w.actual} kg</strong>, the student estimated {w.estimated} kg
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-on-surface-variant">
                        The student gets {points.toLocaleString()} RePoints. This cannot be undone.
                    </p>
                </ConfirmDialog>
            )}
        </Card>
    );
}

export default AgentDashboard;
