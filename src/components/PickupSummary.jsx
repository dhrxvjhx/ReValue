import { Recycle } from "lucide-react";
import IconTile from "./ui/IconTile";
import StatusBadge from "./ui/StatusBadge";
import { parseSchedule, pickupMaterials, pickupRef } from "../config/format";

/* Top of every pickup card: what it is, when, and where it stands */
export default function PickupSummary({ pickup }) {
    const { date, slot } = parseSchedule(pickup.scheduledDate);

    return (
        <div className="flex items-start gap-4">
            <IconTile icon={Recycle} />
            <div className="flex-1 min-w-0">
                <p className="font-headline font-bold">{pickupMaterials(pickup) || "Pickup"}</p>
                <p className="mt-0.5 text-sm text-on-surface-variant">
                    <span className="whitespace-nowrap">{date}</span>{" "}
                    <span className="whitespace-nowrap">{slot}</span>
                </p>
                <p className="text-sm text-on-surface-variant">{pickupRef(pickup.id)}</p>
            </div>
            <StatusBadge status={pickup.status} />
        </div>
    );
}
