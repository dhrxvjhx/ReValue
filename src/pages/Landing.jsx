import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const Landing = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-darkBg text-white flex flex-col items-center justify-center px-6">

            {/* HERO */}
            <motion.h1
                initial={{ opacity: 0, y: -30 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl font-bold text-primary mb-4"
            >
                ReValue ♻️
            </motion.h1>

            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-gray-300 text-center max-w-xl mb-8"
            >
                Turn your waste into rewards.
                A smart, gamified platform for sustainable living.
            </motion.p>

            {/* CTA */}
            <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate("/app")}
                className="bg-primary text-black font-semibold px-8 py-3 rounded-xl shadow-lg"
            >
                Get Started 🚀
            </motion.button>

            {/* FEATURES */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-5xl">
                {[
                    "♻️ Easy Recycling",
                    "💰 Earn Rewards",
                    "🏆 Gamified Experience",
                ].map((item, index) => (
                    <div
                        key={index}
                        className="bg-glass p-6 rounded-2xl backdrop-blur-md border border-white/10 text-center"
                    >
                        {item}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Landing;