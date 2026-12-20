export default function WasteTags({ pickup }) {
    return (
        <ul className="flex flex-wrap gap-2">
            {(pickup.actualWeights || pickup.items || []).map((item, index) => (
                <li
                    key={index}
                    className="px-3 py-1 rounded-full bg-surface-container-high text-sm text-on-surface-variant"
                >
                    <span className="capitalize">{item.type}</span> {item.actual || item.estimated} kg
                </li>
            ))}
        </ul>
    );
}
