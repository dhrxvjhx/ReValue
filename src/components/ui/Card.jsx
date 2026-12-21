const VARIANTS = {
    solid: "bg-surface-container-lowest shadow-ambient",
    tonal: "bg-surface-container-low",
};

export default function Card({ variant = "solid", className = "", ...props }) {
    return <div className={`rounded-xl p-6 ${VARIANTS[variant]} ${className}`} {...props} />;
}
