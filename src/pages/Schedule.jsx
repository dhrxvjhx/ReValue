import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { createPickup } from "../firebase/pickupService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

function Schedule() {
    const location = useLocation();
    const navigate = useNavigate();

    const { currentUser, userData } = useAuth(); // 🔥 IMPORTANT

    const items = location.state?.items;

    const [date, setDate] = useState("");
    const [saving, setSaving] = useState(false);
    const [timeSlot, setTimeSlot] = useState("9AM - 11AM");

    // Local date as YYYY-MM-DD
    const today = new Date().toLocaleDateString("en-CA");

    // Prevent direct access
    useEffect(() => {
        if (!items) {
            navigate("/app/submit");
        }
    }, [items, navigate]);

    if (!items) return null;

    const handleConfirm = async () => {
        if (!date || date < today) {
            toast.error("Select today or a later date");
            return;
        }

        // 🔥 ADDRESS CHECK (VERY IMPORTANT)
        if (!userData?.address) {
            toast.error("Add your address first, then save to continue booking");
            navigate("/app/settings", { state: { items } });
            return;
        }

        const scheduledDate = `${date} | ${timeSlot}`;

        setSaving(true);

        try {
            await createPickup({
                userId: currentUser.uid,
                items,
                scheduledDate,
                address: userData.address, // 🔥 ADD THIS
            });

            navigate("/app");
        } catch (error) {
            console.error("Error creating pickup:", error);
            toast.error("Could not book the pickup. Try again.");
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold">Schedule Pickup</h2>

            {/* DATE */}
            <div>
                <label className="text-sm text-gray-400">Select Date</label>
                <input
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full mt-2 p-2 bg-[#1f2937] rounded"
                />
            </div>

            {/* TIME SLOT */}
            <div>
                <label className="text-sm text-gray-400">Select Time Slot</label>
                <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full mt-2 p-2 bg-[#1f2937] rounded"
                >
                    <option>9AM - 11AM</option>
                    <option>11AM - 1PM</option>
                    <option>2PM - 4PM</option>
                    <option>4PM - 6PM</option>
                </select>
            </div>

            {/* CONFIRM BUTTON */}
            <button
                onClick={handleConfirm}
                disabled={saving}
                className="w-full py-3 bg-primary rounded-xl disabled:opacity-50"
            >
                {saving ? "Booking..." : "Confirm Pickup"}
            </button>
        </div>
    );
}

export default Schedule;