import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile,
} from "firebase/auth";
import { auth, db } from "../firebase/firebase";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import {
    collection,
    query,
    where,
    getDocs,
    updateDoc,
    doc,
    increment,
} from "firebase/firestore";
import { createUserIfNotExists } from "../firebase/firestoreService";

function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [referralInput, setReferralInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const { currentUser, userData } = useAuth();

    const redirectPath = location.state?.from?.pathname;

    // 🔁 REDIRECT AFTER LOGIN / REGISTER
    useEffect(() => {
        if (!currentUser || !userData || !success) return;

        if (redirectPath) {
            navigate(redirectPath, { replace: true });
        } else {
            navigate("/app", { replace: true });
        }
    }, [currentUser, userData, success, navigate, redirectPath]);

    // 🔐 FORGOT PASSWORD
    const handleForgotPassword = async () => {
        if (!email) {
            toast.error("Enter your email first");
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            toast.success("📩 Reset email sent!");
        } catch (error) {
            let message = "Something went wrong";

            switch (error.code) {
                case "auth/user-not-found":
                    message = "No account found with this email";
                    break;
                case "auth/invalid-email":
                    message = "Invalid email format";
                    break;
            }

            toast.error(message);
        }
    };

    // 🎁 APPLY REFERRAL
    const applyReferral = async (code, newUserId) => {
        if (!code) return;

        try {
            const q = query(
                collection(db, "users"),
                where("referralCode", "==", code.toUpperCase())
            );

            const snapshot = await getDocs(q);

            if (!snapshot.empty) {
                const referrerId = snapshot.docs[0].id;

                await updateDoc(doc(db, "users", referrerId), {
                    totalPoints: increment(50),
                });

                await updateDoc(doc(db, "users", newUserId), {
                    totalPoints: increment(20),
                    referredBy: code.toUpperCase(),
                });

                toast.success("Referral applied 🎁");
            }
        } catch (err) {
            console.error("Referral error:", err);
        }
    };

    // 🔥 MAIN SUBMIT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
                toast.success("Welcome back!");
            } else {
                // 🛑 NAME VALIDATION
                if (!name.trim()) {
                    toast.error("Enter valid name");
                    return;
                }

                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

                const user = userCredential.user;

                // ✅ SAVE DISPLAY NAME
                await updateProfile(user, {
                    displayName: name,
                });

                // ✅ CREATE USER IN FIRESTORE
                await createUserIfNotExists(user, name);

                // 🎁 APPLY REFERRAL
                await applyReferral(referralInput, user.uid);

                toast.success("Account created successfully!");
            }

            setSuccess(true);
        } catch (error) {
            let message = "Something went wrong";

            switch (error.code) {
                case "auth/email-already-in-use":
                    message = "Email already registered";
                    break;
                case "auth/invalid-email":
                    message = "Invalid email format";
                    break;
                case "auth/weak-password":
                    message = "Password must be at least 6 characters";
                    break;
                case "auth/user-not-found":
                    message = "No account found";
                    break;
                case "auth/wrong-password":
                    message = "Incorrect password";
                    break;
            }

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-darkBg flex items-center justify-center px-4 text-white">
            <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-glass backdrop-blur-xl border border-white/10 rounded-3xl p-8 w-full max-w-md space-y-6"
            >
                <h2 className="text-2xl font-bold text-center">
                    {isLogin ? "Welcome Back" : "Create Account"}
                </h2>

                {/* TOGGLE */}
                <div className="flex bg-white/5 rounded-xl p-1">
                    <button
                        onClick={() => setIsLogin(true)}
                        className={`flex-1 py-2 rounded-lg ${isLogin ? "bg-primary text-black font-semibold" : "text-gray-300"
                            }`}
                    >
                        Login
                    </button>

                    <button
                        onClick={() => setIsLogin(false)}
                        className={`flex-1 py-2 rounded-lg ${!isLogin ? "bg-primary text-black font-semibold" : "text-gray-300"
                            }`}
                    >
                        Register
                    </button>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Full Name"
                            className="w-full p-3 bg-[#1f2937] rounded-xl"
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    )}

                    <input
                        type="email"
                        placeholder="Email"
                        className="w-full p-3 bg-[#1f2937] rounded-xl"
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        className="w-full p-3 bg-[#1f2937] rounded-xl"
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {!isLogin && (
                        <input
                            type="text"
                            placeholder="Referral Code (optional)"
                            value={referralInput}
                            onChange={(e) => setReferralInput(e.target.value)}
                            className="w-full p-3 bg-[#1f2937] rounded-xl"
                        />
                    )}

                    <button
                        disabled={loading}
                        className="w-full py-3 bg-primary text-black rounded-xl font-semibold disabled:opacity-50"
                    >
                        {loading
                            ? "Please wait..."
                            : isLogin
                                ? "Login"
                                : "Create Account"}
                    </button>
                </form>

                {/* FORGOT PASSWORD */}
                {isLogin && (
                    <button
                        onClick={handleForgotPassword}
                        className="text-sm text-gray-400 hover:text-primary"
                    >
                        Forgot Password?
                    </button>
                )}
            </motion.div>
        </div>
    );
}

export default Auth;