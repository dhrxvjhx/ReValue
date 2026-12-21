const TONES = {
    active: "bg-secondary-container text-on-secondary-container",
    muted: "bg-surface-container-high text-on-surface-variant",
    hero: "bg-white/15 text-white",
};

export default function IconTile({ icon: Icon, tone = "active", size = 20 }) {
    return (
        <span
            aria-hidden="true"
            className={`grid place-items-center shrink-0 w-11 h-11 rounded-full ${TONES[tone]}`}
        >
            <Icon size={size} />
        </span>
    );
}
