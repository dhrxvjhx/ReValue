import Card from "./Card";

export default function Stat({ icon: Icon, label, value }) {
    return (
        <Card className="!p-5">
            {Icon && <Icon size={20} className="mb-3 text-secondary" aria-hidden="true" />}
            <p className="font-headline text-2xl font-bold tabular-nums break-words">{value}</p>
            <p className="mt-0.5 text-sm text-on-surface-variant">{label}</p>
        </Card>
    );
}
