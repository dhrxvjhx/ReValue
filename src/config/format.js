// Emoji stay in stored names and messages; the UI draws icons instead
export const plain = (text = "") =>
    text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").trim();

export const pickupRef = (id) => `#${id.slice(0, 6).toUpperCase()}`;

const day = { day: "numeric", month: "short" };

export const formatDate = (timestamp) =>
    timestamp?.toDate?.().toLocaleDateString([], day) ?? "";

export const formatTime = (timestamp) =>
    timestamp?.toDate?.().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) ?? "";

/* "2026-12-20 | 9AM - 11AM" to { date: "Sun, 20 Dec", slot: "9AM - 11AM" } */
export const parseSchedule = (scheduledDate = "") => {
    const [raw, slot = ""] = scheduledDate.split("|").map((part) => part.trim());
    const date = new Date(`${raw}T00:00`);

    return {
        date: isNaN(date) ? raw || "No date" : date.toLocaleDateString([], { weekday: "short", ...day }),
        slot,
    };
};

/* Verified weight once collected, the student's estimate before that */
export const pickupWeight = (pickup) =>
    Math.round(
        (pickup.actualWeights || pickup.items || []).reduce(
            (sum, item) => sum + Number(item.actual || item.estimated || 0),
            0
        ) * 10
    ) / 10;

export const pickupMaterials = (pickup) =>
    [...new Set((pickup.actualWeights || pickup.items || []).map((item) => item.type))]
        .join(", ")
        .replace(/^./, (c) => c.toUpperCase());

/* "Today", "Yesterday" or "Sat, 19 Dec" */
export const formatDay = (timestamp, now = new Date()) => {
    const date = timestamp?.toDate?.();
    if (!date) return "Earlier";

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    if (date.toDateString() === now.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString([], { weekday: "short", ...day });
};
