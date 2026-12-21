export const POINTS_PER_KG = 10;
export const RUPEES_PER_POINT = 0.5;

export const calculatePoints = (weights) =>
    Math.round(
        weights.reduce((sum, w) => sum + Number(w.actual || 0), 0) * POINTS_PER_KG
    );

/* Three times over or under the estimate is more likely a typo than a bad guess */
export const isFarOff = (estimated, actual) =>
    Number(actual) > Number(estimated) * 3 || Number(actual) < Number(estimated) / 3;

export const sumPoints = (pickups) =>
    pickups.reduce((sum, p) => sum + (p.pointsEarned || 0), 0);

/* Points per calendar week (Monday start), oldest first, for the last `max` active weeks */
export const pointsByWeek = (pickups, max = 6) => {
    const weeks = new Map();

    pickups.forEach((p) => {
        const monday = p.completedAt?.toDate?.();
        if (!monday) return;

        monday.setHours(0, 0, 0, 0);
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

        const key = monday.getTime();
        weeks.set(key, (weeks.get(key) || 0) + (p.pointsEarned || 0));
    });

    return [...weeks]
        .sort(([a], [b]) => a - b)
        .slice(-max)
        .map(([start, points]) => ({ start: new Date(start), points }));
};
