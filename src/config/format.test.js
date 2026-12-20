import test from "node:test";
import assert from "node:assert/strict";
import { bySchedule, plain, parseSchedule, slotTime, pickupWeight, pickupMaterials, formatDay } from "./format.js";

const at = (date) => ({ toDate: () => date });

test("plain drops emoji but keeps digits and symbols", () => {
    assert.equal(plain("🚚 New pickup assigned to you"), "New pickup assigned to you");
    assert.equal(plain("Plant a Tree 🌳"), "Plant a Tree");
    assert.equal(plain("₹50 Amazon Voucher"), "₹50 Amazon Voucher");
});

test("parseSchedule splits the stored text and survives bad values", () => {
    assert.equal(parseSchedule("2026-12-20 | 9AM - 11AM").slot, "9AM - 11AM");
    assert.match(parseSchedule("2026-12-20 | 9AM - 11AM").date, /20/);
    assert.deepEqual(parseSchedule(undefined), { date: "No date", slot: "" });
    assert.deepEqual(parseSchedule("soon"), { date: "soon", slot: "" });
});

test("pickupWeight prefers the verified weight", () => {
    const items = [{ type: "plastic", estimated: "3" }, { type: "paper", estimated: "0.2" }];
    assert.equal(pickupWeight({ items }), 3.2);
    assert.equal(
        pickupWeight({ items, actualWeights: [{ type: "plastic", estimated: "3", actual: "2.5" }] }),
        2.5
    );
    assert.equal(pickupWeight({}), 0);
    assert.equal(pickupMaterials({ items }), "Plastic, paper");
});

test("formatDay uses the local calendar day", () => {
    const now = new Date(2026, 0, 1, 0, 30);
    assert.equal(formatDay(at(new Date(2026, 0, 1, 0, 5)), now), "Today");
    assert.equal(formatDay(at(new Date(2025, 11, 31, 23, 50)), now), "Yesterday");
    assert.equal(formatDay(null, now), "Earlier");
});

test("slotTime reads both ends of a window and sorts bad values last", () => {
    const at = (h) => new Date(2026, 11, 20, h).getTime();
    assert.equal(slotTime("2026-12-20 | 9AM - 11AM"), at(9));
    assert.equal(slotTime("2026-12-20 | 11AM - 1PM", 1), at(13));
    assert.equal(slotTime("2026-12-20 | 12PM - 2PM"), at(12));

    const rows = [undefined, "2026-12-20 | 2PM - 4PM", "soon", "2026-12-20 | 9AM - 11AM", "2026-12-19 | 4PM - 6PM"];
    assert.deepEqual(rows.map((scheduledDate) => ({ scheduledDate })).sort(bySchedule).map((r) => r.scheduledDate), [
        "2026-12-19 | 4PM - 6PM", "2026-12-20 | 9AM - 11AM", "2026-12-20 | 2PM - 4PM", undefined, "soon",
    ]);
});
