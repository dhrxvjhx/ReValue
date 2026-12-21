export default function Section({ title, action, className = "", children }) {
    return (
        <section className={className}>
            <div className="flex items-center justify-between gap-4 min-h-11 mb-2">
                <h2 className="text-lg font-bold">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}
