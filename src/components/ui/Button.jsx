const VARIANTS = {
    primary: "rounded-full bg-cta text-white shadow-ambient hover:brightness-110",
    secondary: "rounded-md bg-surface-container-highest text-on-surface hover:brightness-95",
    tertiary: "rounded-full text-primary hover:bg-surface-container-high",
    danger: "rounded-full bg-error-container text-on-error-container hover:brightness-95",
};

export default function Button({ variant = "primary", className = "", ...props }) {
    return (
        <button
            type="button"
            className={`inline-flex items-center justify-center gap-2 min-h-11 px-6 py-2.5 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${VARIANTS[variant]} ${className}`}
            {...props}
        />
    );
}
