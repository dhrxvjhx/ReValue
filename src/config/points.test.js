import { test } from "node:test";
import assert from "node:assert/strict";
import { calculatePoints, isFarOff, pointsByWeek } from "./points.js";

const on = (date, pointsEarned) => ({
    pointsEarned,
    completedAt: { toDate: () => new Date(date) },
});

test("10 points per kg, rounded once, with weights typed as text", () => {
    assert.equal(calculatePoints([{ actual: "3" }]), 30);
    assert.equal(calculatePoints([{ actual: "0.04" }, { actual: 0.04 }]), 1);
    assert.equal(calculatePoints([{ actual: "" }]), 0);
});

test("weeks start on Monday and months never mix", () => {
    const weeks = pointsByWeek([
        on("2026-12-03T10:00", 5),
        on("2026-11-03T10:00", 10),
        on("2026-12-06T23:59", 7), // Sunday, same week as the 3rd
        on("2026-12-07T00:00", 1), // Monday, next week
        { pointsEarned: 99, completedAt: null },
    ]);

    assert.deepEqual(
        weeks.map((w) => [w.start.getMonth() + 1, w.start.getDate(), w.points]),
        [[11, 2, 10], [11, 30, 12], [12, 7, 1]]
    );
});

test("isFarOff flags a slipped decimal point, not a rough guess", () => {
    assert.equal(isFarOff("2.5", "250"), true);
    assert.equal(isFarOff("2.5", "0.25"), true);
    assert.equal(isFarOff("2.5", "4"), false);
    assert.equal(isFarOff("2.5", "7.5"), false);
});
