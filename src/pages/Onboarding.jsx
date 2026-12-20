import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Gift, LayoutGrid, CirclePlus, Truck, User, Compass } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/firebase";
import { doc, updateDoc } from "firebase/firestore";
import Button from "../components/ui/Button";
import Logo from "../components/Logo";
import { useTitle } from "../config/useTitle";

const slides = [
    {
        icon: Truck,
        title: "Recycle from your door",
        desc: "Choose a day and time. An agent comes to you and weighs your waste.",
    },
    {
        icon: Gift,
        title: "Earn while you recycle",
        desc: "Verified weight becomes RePoints. Redeem them for a voucher, a tree or an eco T-shirt.",
    },
    {
        icon: Compass,
        title: "Find your way around",
        sections: [
            { icon: LayoutGrid, name: "Home", text: "your balance and next pickup" },
            { icon: CirclePlus, name: "Pickup", text: "book a new collection" },
            { icon: Gift, name: "Rewards", text: "spend your RePoints" },
            { icon: User, name: "Profile", text: "your level, badges and settings" },
        ],
    },
];

const Onboarding = () => {
    useTitle("Welcome");

    const [index, setIndex] = useState(0);
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const { icon: Icon, title, desc, sections } = slides[index];
    const isLast = index === slides.length - 1;

    const finish = async () => {
        setSaving(true);

        try {
            await updateDoc(doc(db, "users", currentUser.uid), { hasOnboarded: true });
            navigate("/app");
        } catch (err) {
            console.error(err);
            toast.error("Could not continue. Check your connection and try again.");
            setSaving(false);
        }
    };

    return (
        <div className="flex flex-col min-h-[100dvh] max-w-md mx-auto px-6 py-6">
            <header className="flex items-center justify-between min-h-11">
                <Logo />
                {!isLast && (
                    <Button variant="tertiary" onClick={finish} disabled={saving}>Skip</Button>
                )}
            </header>

            <main key={index} className="flex-1 flex flex-col justify-center py-8 animate-fade motion-safe:animate-enter">
                <div
                    aria-hidden="true"
                    className={`grid place-items-center rounded-xl bg-hero text-secondary-fixed ${sections ? "h-40" : "h-72"}`}
                >
                    <Icon strokeWidth={1.25} className={sections ? "w-20 h-20" : "w-32 h-32"} />
                </div>

                <h1 className="mt-10 text-4xl font-extrabold">{title}</h1>
                {desc && <p className="mt-4 text-lg text-on-surface-variant">{desc}</p>}
                {sections && (
                    <ul className="mt-5 space-y-4">
                        {sections.map(({ icon: SectionIcon, name, text }) => (
                            <li key={name} className="flex items-center gap-3 text-on-surface-variant">
                                <SectionIcon size={20} className="shrink-0 text-secondary" aria-hidden="true" />
                                <span><strong className="text-on-surface">{name}</strong>: {text}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </main>

            <footer>
                <div className="flex items-center gap-2 mb-6">
                    {slides.map((slide, i) => (
                        <span
                            key={slide.title}
                            aria-hidden="true"
                            className={`h-2 rounded-full transition-all motion-reduce:transition-none ${i === index ? "w-10 bg-secondary" : "w-4 bg-outline-variant"}`}
                        />
                    ))}
                    <p role="status" className="ml-2 text-sm text-on-surface-variant">
                        Step {index + 1} of {slides.length}
                    </p>
                </div>

                <div className="flex gap-3">
                    {index > 0 && (
                        <Button variant="secondary" onClick={() => setIndex(index - 1)} aria-label="Back" className="w-14 !px-0">
                            <ArrowLeft size={20} aria-hidden="true" />
                        </Button>
                    )}
                    <Button
                        onClick={isLast ? finish : () => setIndex(index + 1)}
                        disabled={saving}
                        className="flex-1 min-h-14 !text-base"
                    >
                        {isLast ? "Enter the app" : "Next"}
                        <ArrowRight size={20} aria-hidden="true" />
                    </Button>
                </div>
            </footer>
        </div>
    );
};

export default Onboarding;
