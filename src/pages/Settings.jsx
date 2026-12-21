import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Monitor, Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { getTheme, setTheme } from "../config/theme";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Chip from "../components/ui/Chip";
import Input from "../components/ui/Input";
import PageHeader from "../components/ui/PageHeader";

function Settings() {
    const { currentUser, userData } = useAuth();
    const navigate = useNavigate();

    // Set when Schedule sent the user here to add an address mid-booking
    const items = useLocation().state?.items;

    // ProtectedRoute waits for userData, so it is already here on first render
    const [form, setForm] = useState({
        name: userData?.name || "",
        phone: userData?.phone || "",
        address: userData?.address || "",
    });
    const [saving, setSaving] = useState(false);

    const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            await updateDoc(doc(db, "users", currentUser.uid), form);
            toast.success("Settings saved");

            if (items && form.address) navigate("/app/schedule", { state: { items } });
        } catch (err) {
            console.error(err);
            toast.error("Could not save. Try again.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-6">
            <PageHeader title="Settings" />

            <form onSubmit={save}>
                <Card className="space-y-5">
                    <h2 className="text-lg font-bold">Your details</h2>
                    <Input label="Name" autoComplete="name" value={form.name} onChange={change("name")} />
                    <Input label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={change("phone")} />
                    <Input
                        label="Address"
                        autoComplete="street-address"
                        hint="Agents collect your waste here"
                        value={form.address}
                        onChange={change("address")}
                    />
                    <Button type="submit" disabled={saving} className="w-full min-h-12">
                        {saving ? "Saving…" : "Save changes"}
                    </Button>
                </Card>
            </form>

            <ThemePicker />

            <Card variant="tonal">
                <h2 className="text-lg font-bold">About</h2>
                <p className="mt-2 text-on-surface-variant">
                    Made by{" "}
                    <a
                        href="https://github.com/dhrxvjhx"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center min-h-11 font-semibold text-secondary underline underline-offset-4"
                    >
                        Dhruv Jha
                    </a>
                </p>
                <p className="text-sm text-on-surface-variant">Version 1.0.0</p>
            </Card>
        </div>
    );
}

const THEMES = [
    { value: "system", label: "Device", icon: Monitor },
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
];

function ThemePicker() {
    const [theme, setCurrent] = useState(getTheme);

    const choose = (value) => {
        setTheme(value);
        setCurrent(value);
    };

    return (
        <Card>
            <h2 className="mb-4 text-lg font-bold">Appearance</h2>
            <div role="group" aria-label="Theme" className="flex flex-wrap gap-2">
                {THEMES.map(({ value, label, icon: Icon }) => (
                    <Chip key={value} active={theme === value} onClick={() => choose(value)}>
                        <Icon size={16} aria-hidden="true" />
                        {label}
                    </Chip>
                ))}
            </div>
        </Card>
    );
}

export default Settings;
