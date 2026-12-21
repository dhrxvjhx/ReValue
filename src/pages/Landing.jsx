import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Button from "../components/ui/Button";
import Logo from "../components/Logo";
import Skyline from "../components/Skyline";
import { POINTS_PER_KG } from "../config/points";
import { useTitle } from "../config/useTitle";

const STEPS = [
    { title: "Book a pickup", text: "Tell us what you have and choose a day and time." },
    { title: "We weigh it", text: "An agent comes to you and weighs your waste at the door." },
    { title: "Spend your RePoints", text: `Every kilogram earns ${POINTS_PER_KG} RePoints to redeem for rewards.` },
];

const Landing = () => {
    useTitle();

    return (
        <main>
            <div className="relative flex flex-col min-h-[100dvh] overflow-hidden bg-gradient-to-b from-secondary-container to-surface">
                <Skyline className="absolute inset-x-0 bottom-0 w-full h-[55%]" />

                <div className="relative flex items-center justify-between w-full max-w-5xl mx-auto px-6 h-20">
                    <Logo className="text-on-secondary-container" />
                    <Button to="/auth" variant="secondary">Log in</Button>
                </div>

                <div className="relative flex flex-1 items-center justify-center px-6 pb-16">
                    <div className="w-full max-w-lg p-8 md:p-12 rounded-xl bg-surface-container-lowest/90 backdrop-blur-lg shadow-ambient text-center animate-fade motion-safe:animate-enter">
                        <h1 className="text-5xl md:text-6xl font-extrabold leading-[1.05]">
                            Your waste, <em className="text-secondary">revalued.</em>
                        </h1>
                        <p className="mt-5 text-lg text-on-surface-variant">
                            Book a recycling pickup on campus and turn every kilogram into rewards.
                        </p>
                        <Button to="/app" className="mt-8 w-full min-h-14 !text-base">
                            Get started
                            <ArrowRight size={20} aria-hidden="true" />
                        </Button>
                    </div>
                </div>
            </div>

            <section className="max-w-5xl mx-auto px-6 py-20">
                <h2 className="text-3xl font-extrabold">How it works</h2>
                <ol className="mt-10 grid gap-10 md:grid-cols-3">
                    {STEPS.map(({ title, text }, index) => (
                        <li key={title}>
                            <span aria-hidden="true" className="font-headline text-5xl font-extrabold text-secondary">
                                {index + 1}
                            </span>
                            <h3 className="mt-3 text-xl font-bold">{title}</h3>
                            <p className="mt-2 text-on-surface-variant">{text}</p>
                        </li>
                    ))}
                </ol>
                <p className="mt-12 text-on-surface-variant">
                    Already have an account?{" "}
                    <Link to="/auth" className="inline-flex items-center min-h-11 font-semibold text-secondary underline underline-offset-4">
                        Log in
                    </Link>
                </p>
            </section>
        </main>
    );
};

export default Landing;
