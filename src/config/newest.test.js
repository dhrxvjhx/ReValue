import test from "node:test";
import assert from "node:assert/strict";
import { newestOnly } from "./newest.js";

const later = (value, ms) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

test("newestOnly drops a late older result", async () => {
    const run = newestOnly(), shown = [];
    await Promise.all([run(later("old", 30), (v) => shown.push(v)), run(later("new", 5), (v) => shown.push(v))]);
    assert.deepEqual(shown, ["new"]);
});

test("newestOnly still shows results while newer loads keep starting", async () => {
    const run = newestOnly(), shown = [];
    const first = run(later(1, 10), (v) => shown.push(v));
    run(later(2, 40), (v) => shown.push(v)); // still running when 1 finishes
    await first;
    assert.deepEqual(shown, [1]);
});
