import { Link } from "react-router-dom";

const VARIANTS = {
    primary: "rounded-full bg-cta text-white shadow-ambient hover:brightness-95",
    light: "rounded-full bg-secondary-fixed text-on-secondary-fixed hover:brightness-95",
    secondary: "rounded-full bg-surface-container-highest text-on-surface hover:brightness-95",
    tertiary: "rounded-full text-primary hover:bg-surface-container-high",
    danger: "rounded-full bg-error-container text-on-error-container hover:brightness-95",
};

/* Pass `to` for a route or `href` for another site; it renders the right link */
export default function Button({ variant = "primary", className = "", ...props }) {
    const Tag = props.to ? Link : props.href ? "a" : "button";

    return (
        <Tag
            {...(Tag === "button" && { type: "button" })}
            className={`inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 text-sm font-semibold transition motion-safe:active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none ${VARIANTS[variant]} ${className}`}
            {...props}
        />
    );
}
