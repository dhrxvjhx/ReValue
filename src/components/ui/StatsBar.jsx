export default function StatsBar({ pending, assigned, completed }) {
    return (
        <div className="grid grid-cols-3 gap-3">
            <Stat label="Pending" value={pending} />
            <Stat label="Assigned" value={assigned} />
            <Stat label="Completed" value={completed} />
        </div>
    );
}

function Stat({ label, value }) {
    return (
        <div className="bg-surface-container-low p-4 rounded-md text-center">
            <p className="font-headline text-2xl font-bold text-primary">{value}</p>
            <p className="text-xs text-on-surface-variant">{label}</p>
        </div>
    );
}