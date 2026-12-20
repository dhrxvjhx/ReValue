import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { getTheme, setTheme } from "../config/theme";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";

function Settings() {
    const { currentUser, userData } = useAuth();
    const navigate = useNavigate();

    // Set when Schedule sent the user here to add an address mid-booking
    const items = useLocation().state?.items;

    const [form, setForm] = useState({
        name: "",
        phone: "",
        address: "",
    });

    useEffect(() => {
        if (userData) {
            setForm({
                name: userData.name || "",
                phone: userData.phone || "",
                address: userData.address || "",
            });
        }
    }, [userData]);

    const save = async () => {
        try {
            await updateDoc(doc(db, "users", currentUser.uid), form);
            toast.success("Settings saved");

            if (items && form.address) navigate("/app/schedule", { state: { items } });
        } catch (err) {
            console.error(err);
            toast.error("Could not save. Try again.");
        }
    };

    return (
        <div className="space-y-6">

            <h2 className="text-xl font-semibold">⚙️ Settings</h2>

            <Section title="Profile">
                <Input label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
                <Input label="Phone" value={form.phone} onChange={v => setForm({ ...form, phone: v })} />
            </Section>

            <Section title="Address">
                <Input label="Address" value={form.address} onChange={v => setForm({ ...form, address: v })} />
            </Section>

            <ThemePicker />

            <Section title="About">
                <p className="text-sm text-gray-400">
                    Made with ❤️ by{" "}
                    <a
                        href="https://github.com/dhrxvjhx"
                        target="_blank"
                        className="text-primary underline"
                    >
                        Dhruv Jha
                    </a>
                </p>
                <p className="text-xs text-gray-500 mt-1">Version 1.0.0</p>
            </Section>

            <button
                onClick={save}
                className="w-full py-3 bg-primary rounded-xl"
            >
                Save Changes
            </button>
        </div>
    );
}

function Section({ title, children }) {
    return (
        <div className="bg-[#020617] p-4 rounded-2xl space-y-3">
            <p className="text-xs text-gray-400">{title}</p>
            {children}
        </div>
    );
}

const THEMES = { system: "Device", light: "Light", dark: "Dark" };

function ThemePicker() {
    const [theme, setCurrent] = useState(getTheme);

    const choose = (value) => {
        setTheme(value);
        setCurrent(value);
    };

    return (
        <Card>
            <h3 className="font-semibold mb-4">Appearance</h3>
            <div role="group" aria-label="Theme" className="flex gap-2">
                {Object.entries(THEMES).map(([value, label]) => (
                    <Chip key={value} active={theme === value} onClick={() => choose(value)}>
                        {label}
                    </Chip>
                ))}
            </div>
        </Card>
    );
}

function Input({ label, value, onChange }) {
    return (
        <div>
            <p className="text-xs text-gray-400 mb-1">{label}</p>
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-[#111827] p-3 rounded-xl"
            />
        </div>
    );
}

export default Settings;
