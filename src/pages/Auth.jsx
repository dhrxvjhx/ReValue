import { useState, useEffect } from "react";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    updateProfile,
} from "firebase/auth";
import { auth } from "../firebase/firebase";
import { Link, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { createUserIfNotExists, applyReferral } from "../firebase/firestoreService";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Logo from "../components/Logo";
import { useTitle } from "../config/useTitle";

const RESET_SENT = "If an account uses this email, we sent it a reset link. Check your inbox.";

function Auth() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [referralInput, setReferralInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    useTitle(isLogin ? "Log in" : "Sign up");

    const navigate = useNavigate();
    const location = useLocation();

    const { currentUser, userData } = useAuth();

    const redirectPath = location.state?.from?.pathname;

    // REDIRECT AFTER LOGIN / REGISTER
    useEffect(() => {
        if (!currentUser || !userData || !success) return;

        if (redirectPath) {
            navigate(redirectPath, { replace: true });
        } else {
            navigate("/app", { replace: true });
        }
    }, [currentUser, userData, success, navigate, redirectPath]);

    // FORGOT PASSWORD
    const handleForgotPassword = async () => {
        if (!email) {
            toast.error("Enter your email first");
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            toast.success(RESET_SENT);
        } catch (error) {
            let message = "Something went wrong. Check your connection and try again.";

            switch (error.code) {
                // Same answer as success, so the form never reveals which emails have accounts
                case "auth/user-not-found":
                    toast.success(RESET_SENT);
                    return;
                case "auth/invalid-email":
                    message = "Invalid email format";
                    break;
            }

            toast.error(message);
        }
    };

    // REFERRAL: a problem here must not fail the sign-up itself
    const handleReferral = async (newUserId) => {
        if (!referralInput.trim()) return;

        try {
            if (await applyReferral(referralInput, newUserId)) {
                toast.success("Referral applied");
            } else {
                toast.error("Referral code not found");
            }
        } catch (err) {
            console.error("Referral error:", err);
            toast.error("Referral code could not be applied");
        }
    };

    // MAIN SUBMIT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            if (isLogin) {
                const { user } = await signInWithEmailAndPassword(auth, email, password);

                // Repairs accounts whose sign-up stopped before the user document was saved
                await createUserIfNotExists(user);
                toast.success("Welcome back!");
            } else {
                // NAME VALIDATION
                if (!name.trim()) {
                    toast.error("Enter your name");
                    return;
                }

                const userCredential = await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

                const user = userCredential.user;

                // SAVE DISPLAY NAME
                await updateProfile(user, {
                    displayName: name,
                });

                // CREATE USER IN FIRESTORE
                await createUserIfNotExists(user, name);

                // APPLY REFERRAL
                await handleReferral(user.uid);

                toast.success("Account created successfully!");
            }

            setSuccess(true);
        } catch (error) {
            let message = "Something went wrong. Check your connection and try again.";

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
                case "auth/wrong-password":
                case "auth/invalid-credential":
                    message = "Wrong email or password";
                    break;
            }

            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[100dvh] px-4 py-10 bg-gradient-to-b from-secondary-container/60 to-surface">
            <Link to="/" className="inline-flex items-center min-h-11 mb-6">
                <Logo />
            </Link>

            <main className="w-full max-w-md p-6 md:p-8 rounded-xl bg-surface-container-lowest shadow-ambient">
                <h1 className="text-3xl font-extrabold">
                    {isLogin ? "Welcome back" : "Join ReValue"}
                </h1>
                <p className="mt-2 text-on-surface-variant">
                    {isLogin
                        ? "Log in to book pickups and spend your RePoints."
                        : "Create an account to book your first pickup."}
                </p>

                <div role="group" aria-label="Log in or sign up" className="flex gap-1 mt-6 p-1 rounded-full bg-surface-container-high">
                    {[["Log in", true], ["Sign up", false]].map(([label, value]) => (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={isLogin === value}
                            onClick={() => setIsLogin(value)}
                            className={`flex-1 min-h-11 rounded-full text-sm font-semibold transition-colors ${isLogin === value
                                ? "bg-secondary-fixed text-on-secondary-fixed"
                                : "text-on-surface-variant hover:bg-surface-container-highest"
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    {!isLogin && (
                        <Input
                            label="Full name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    )}

                    <Input
                        label="Email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <Input
                        label="Password"
                        type="password"
                        autoComplete={isLogin ? "current-password" : "new-password"}
                        hint={isLogin ? undefined : "At least 6 characters"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    {!isLogin && (
                        <Input
                            label="Referral code (optional)"
                            type="text"
                            autoComplete="off"
                            hint="You get 20 RePoints, and your friend gets 50"
                            value={referralInput}
                            onChange={(e) => setReferralInput(e.target.value)}
                        />
                    )}

                    <Button type="submit" disabled={loading} className="w-full min-h-14 !text-base">
                        {loading ? "Please wait…" : isLogin ? "Log in" : "Create account"}
                    </Button>
                </form>

                {isLogin && (
                    <Button variant="tertiary" onClick={handleForgotPassword} className="w-full mt-2">
                        Forgot password?
                    </Button>
                )}
            </main>
        </div>
    );
}

export default Auth;
