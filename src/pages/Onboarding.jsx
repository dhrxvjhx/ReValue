import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { db } from "../firebase/firebase";
import { doc, updateDoc } from "firebase/firestore";

const slides = [
    {
        title: "Recycle Smart ♻️",
        desc: "Schedule pickups and recycle waste easily.",
    },
    {
        title: "Earn Rewards 💰",
        desc: "Get points and redeem exciting rewards.",
    },
    {
        title: "Explore the App 🧭",
        desc: "Dashboard → Overview\nSubmit → Create pickups\nRewards → Redeem\nProfile → Track your progress",
    },
];

const Onboarding = () => {
    const [index, setIndex] = useState(0);
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const handleNext = async () => {
        if (index < slides.length - 1) {
            setIndex(index + 1);
        } else {
            const userRef = doc(db, "users", currentUser.uid);
            await updateDoc(userRef, { hasOnboarded: true });

            navigate("/app");
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-darkBg text-white px-6">

            <motion.div
                key={index}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-center max-w-md"
            >
                <h1 className="text-3xl font-bold text-primary mb-4">
                    {slides[index].title}
                </h1>

                <p className="text-gray-300 mb-8 whitespace-pre-line">
                    {slides[index].desc}
                </p>

                {/* 🔥 PROGRESS DOTS */}
                <div className="flex justify-center gap-2 mb-6">
                    {slides.map((_, i) => (
                        <div
                            key={i}
                            className={`h-2 w-2 rounded-full transition-all ${i === index ? "bg-primary scale-125" : "bg-gray-500"
                                }`}
                        />
                    ))}
                </div>

                {/* BUTTON */}
                <button
                    onClick={handleNext}
                    className="bg-primary text-black px-6 py-3 rounded-xl font-semibold"
                >
                    {index === slides.length - 1 ? "Enter App 🚀" : "Next"}
                </button>
            </motion.div>
        </div>
    );
};

export default Onboarding;