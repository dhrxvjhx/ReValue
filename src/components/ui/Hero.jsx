/* The one saturated card a screen may have, with its icon as a watermark */
export default function Hero({ icon: Icon, tone = "bg-cta", className = "", children }) {
    return (
        <div className={`relative overflow-hidden rounded-xl p-6 md:p-8 text-white shadow-ambient [&_:focus-visible]:outline-secondary-fixed ${tone} ${className}`}>
            {Icon && (
                <Icon
                    aria-hidden="true"
                    strokeWidth={1.25}
                    className="absolute -right-8 -bottom-10 w-44 h-44 opacity-10"
                />
            )}
            <div className="relative">{children}</div>
        </div>
    );
}
