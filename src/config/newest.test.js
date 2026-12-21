import test from "node:test";
import assert from "node:assert/strict";
import { newestOnly } from "./newest.js";

const later = (value, ms) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

test("newestOnly passes a failure on, unless a newer result is already shown", async () => {
    const run = newestOnly(), failed = [];
    const oops = (ms) => later(null, ms).then(() => { throw new Error("x"); });
    await run(oops(5), () => {}, (e) => failed.push(e.message));
    await Promise.all([run(oops(30), () => {}, () => failed.push("late")), run(later("ok", 5), () => {}, () => {})]);
    assert.deepEqual(failed, ["x"]);
    await assert.rejects(run(oops(1), () => {})); // no fail handler: the error is not swallowed
});

test("newestOnly drops older results and errors once a newer load has failed", async () => {
    const run = newestOnly(), seen = [];
    const oops = (ms) => later(null, ms).then(() => { throw new Error("x"); });
    await Promise.all([
        run(later("old", 30), (v) => seen.push(v), () => seen.push("old error")),
        run(oops(40), () => {}, () => seen.push("older error")),
        run(oops(5), () => {}, () => seen.push("new error")),
    ]);
    assert.deepEqual(seen, ["new error"]);
});

test("newestOnly drops a late older result", async () => {
    const run = newestOnly(), shown = [];
    await Promise.all([run(later("old", 30), (v) => shown.push(v)), run(later("new", 5), (v) => shown.push(v))]);
    assert.deepEqual(shown, ["new"]);
});

test("newestOnly still shows results while newer loads keep starting", async () => {
    const run = newestOnly(), shown = [];
    const first = run(later(1, 10), (v) => shown.push(v));
    const second = run(later(2, 40), (v) => shown.push(v)); // still running when 1 finishes
    await first;
    assert.deepEqual(shown, [1]);
    await second;
    assert.deepEqual(shown, [1, 2]);
});
