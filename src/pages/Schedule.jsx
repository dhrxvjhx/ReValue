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
import { parseSchedule } from "../config/format";

const SLOTS = ["9AM - 11AM", "11AM - 1PM", "2PM - 4PM", "4PM - 6PM"];

function Schedule() {
    const location = useLocation();
    const navigate = useNavigate();

    const { currentUser, userData } = useAuth();

    const items = location.state?.items;

    const [date, setDate] = useState("");
    const [saving, setSaving] = useState(false);
    const [reviewing, setReviewing] = useState(false);
    const [timeSlot, setTimeSlot] = useState(SLOTS[0]);

    // Local date as YYYY-MM-DD
    const today = new Date().toLocaleDateString("en-CA");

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

        if (!date || date < today) {
            toast.error("Select today or a later date");
            return;
        }

        if (!userData?.address) {
            toast.error("Add your address first, then save to continue booking");
            navigate("/app/settings", { state: { items } });
            return;
        }

        setReviewing(true);
    };

    const handleConfirm = async () => {
        setSaving(true);

        try {
            await createPickup({
                userId: currentUser.uid,
                items,
                scheduledDate,
                address: userData.address,
            });

            toast.success("Pickup booked");
            navigate("/app");
        } catch (error) {
            console.error("Error creating pickup:", error);
            toast.error("Could not book the pickup. Try again.");
            setSaving(false);
        }
    };

    if (reviewing) {
        const { date: day, slot } = parseSchedule(scheduledDate);
        const points = calculatePoints(items.map(({ estimated }) => ({ actual: estimated })));

        return (
            <div className="space-y-8">
                <BookingSteps current={3} />

                <PageHeader title="Check and confirm" tabTitle="Confirm pickup">
                    An agent will be assigned once you confirm.
                </PageHeader>

                <Card>
                    <h2 className="mb-4 text-lg font-bold">Your waste</h2>
                    <WasteTags pickup={{ items }} />
                </Card>

                <ul className="space-y-3">
                    <ListRow icon={CalendarDays} title={day} meta={slot} />
                    <ListRow icon={MapPin} title={userData.address} meta="Pickup address" />
                    <ListRow icon={Gift} title={`About ${points} RePoints`} meta="Final amount after weighing" />
                </ul>

                <div className="flex gap-3">
                    <Button variant="secondary" onClick={() => setReviewing(false)} disabled={saving} className="min-h-14">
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
                    min={today}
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
                                onClick={() => setTimeSlot(slot)}
                                className="min-h-12"
                            >
                                {slot}
                            </Chip>
                        ))}
                    </div>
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
