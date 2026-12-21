import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { ArrowRight, CalendarDays, Gift, MapPin } from "lucide-react";
import { createPickup } from "../firebase/pickupService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import BookingSteps from "../components/BookingSteps";
import WasteTags from "../components/WasteTags";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Input from "../components/ui/Input";
import ListRow from "../components/ui/ListRow";
import PageHeader from "../components/ui/PageHeader";
import { calculatePoints } from "../config/points";
import { parseSchedule, slotTime } from "../config/format";

const SLOTS = ["9AM - 11AM", "11AM - 1PM", "2PM - 4PM", "4PM - 6PM"];

function Schedule() {
    const location = useLocation();
    const navigate = useNavigate();

    const { currentUser, userData } = useAuth();

    const items = location.state?.items;

    // The review step is its own history entry, so browser Back returns to the date
    const reviewing = Boolean(location.state?.reviewing);

    const [date, setDate] = useState(location.state?.date || "");
    const [saving, setSaving] = useState(false);
    const [chosenSlot, setChosenSlot] = useState(location.state?.timeSlot || SLOTS[0]);

    const now = new Date();
    const isOpen = (day, slot) => slotTime(`${day} | ${slot}`, 1) > now;

    // Local date as YYYY-MM-DD, or tomorrow once today's last window is over
    const firstDay = new Date(now);
    if (!isOpen(now.toLocaleDateString("en-CA"), SLOTS.at(-1))) firstDay.setDate(now.getDate() + 1);
    const minDate = firstDay.toLocaleDateString("en-CA");

    const openSlots = SLOTS.filter((slot) => isOpen(date, slot));
    const timeSlot = openSlots.includes(chosenSlot) ? chosenSlot : openSlots[0];

    // Prevent direct access
    useEffect(() => {
        if (!items) {
            navigate("/app/submit");
        }
    }, [items, navigate]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [reviewing]);

    if (!items) return null;

    const scheduledDate = `${date} | ${timeSlot}`;

    const handleReview = (e) => {
        e.preventDefault();

        if (!date || date < minDate) {
            toast.error(`Select ${parseSchedule(minDate).date} or a later date`);
            return;
        }

        if (!userData?.address) {
            toast.error("Add your address first, then save to continue booking");
            navigate("/app/settings", { state: { items } });
            return;
        }

        const booking = { items, date, timeSlot };

        navigate("/app/schedule", { replace: true, state: booking });
        navigate("/app/schedule", { state: { ...booking, reviewing: true } });
    };

    const handleConfirm = async () => {
        // The page can sit open past the window it shows
        if (!isOpen(date, location.state.timeSlot)) {
            toast.error("That pickup time is over. Choose another one.");
            navigate(-1);
            return;
        }

        // Offline, Firestore waits for a connection instead of failing
        if (!navigator.onLine) {
            toast.error("You are offline. Nothing was booked, try again when you are connected.");
            return;
        }

        setSaving(true);
        const timer = setTimeout(
            () => toast.loading("Still waiting for a connection. Keep this page open, your pickup is not booked yet.", { id: "slow" }),
            8000
        );

        try {
            await createPickup({
                userId: currentUser.uid,
                items,
                scheduledDate,
                address: userData.address,
            });

            toast.success("Pickup booked");
            navigate("/app", { replace: true });
        } catch (error) {
            console.error("Error creating pickup:", error);
            toast.error("Could not book the pickup. Try again.");
            setSaving(false);
        } finally {
            clearTimeout(timer);
            toast.dismiss("slow");
        }
    };

    if (reviewing) {
        const { date: day, slot } = parseSchedule(scheduledDate);
        const points = calculatePoints(items.map(({ estimated }) => ({ actual: estimated })));

        return (
            <div className="space-y-8">
                <BookingSteps current={3} />

                <PageHeader title="Check and confirm" tabTitle="Confirm pickup">
                    An agent will be assigned once you confirm. Check the day and time first: you
                    cannot change or cancel a booking in the app.
                </PageHeader>

                <Card>
                    <h2 className="mb-4 text-lg font-bold">Your waste</h2>
                    <WasteTags pickup={{ items }} />
                </Card>

                <ul className="space-y-3">
                    <ListRow icon={CalendarDays} title={day} meta={slot} />
                    <ListRow icon={MapPin} title={userData?.address} meta="Pickup address" />
                    <ListRow icon={Gift} title={`About ${points} RePoints`} meta="Final amount after weighing" />
                </ul>

                <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => navigate(-1)} disabled={saving} className="min-h-14">
                        Back
                    </Button>
                    <Button onClick={handleConfirm} disabled={saving} className="flex-1 min-h-14 !text-base">
                        {saving ? "Booking…" : "Confirm pickup"}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <form onSubmit={handleReview} className="space-y-8">
            <BookingSteps current={2} />

            <PageHeader title="When should we come?" tabTitle="Schedule pickup">
                Choose a day and a two-hour window.
            </PageHeader>

            <Card className="space-y-6">
                <Input
                    label="Date"
                    type="date"
                    min={minDate}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                />

                <fieldset>
                    <legend className="mb-2 text-sm font-medium text-on-surface-variant">Time</legend>
                    <div className="grid grid-cols-2 gap-3">
                        {SLOTS.map((slot) => (
                            <Chip
                                key={slot}
                                active={timeSlot === slot}
                                onClick={() => setChosenSlot(slot)}
                                disabled={!openSlots.includes(slot)}
                                className="min-h-12"
                            >
                                {slot}
                            </Chip>
                        ))}
                    </div>
                    {openSlots.length < SLOTS.length && (
                        <p className="mt-3 text-sm text-on-surface-variant">Crossed-out times are already over.</p>
                    )}
                </fieldset>
            </Card>

            <div className="flex gap-3">
                <Button
                    variant="secondary"
                    onClick={() => navigate("/app/submit", { state: { items } })}
                    className="min-h-14"
                >
                    Back
                </Button>
                <Button type="submit" className="flex-1 min-h-14 !text-base">
                    Review pickup
                    <ArrowRight size={20} aria-hidden="true" />
                </Button>
            </div>
        </form>
    );
}

export default Schedule;
