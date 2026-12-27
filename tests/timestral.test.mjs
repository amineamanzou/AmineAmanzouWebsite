import test from "node:test";
import assert from "node:assert/strict";
import { replay, runs, result } from "../public/blog/timestral-coroot/data.js";

test("the replay shows completed minutes only, including the last one", () => {
  assert.equal(replay(61).at(-1), 262);
  assert.equal(replay(98).length, 38);
  assert.equal(replay(99).at(-1), 1786);
  assert.equal(replay(150).length, 90);
  assert.equal(Math.max(...replay(150)), 3429);
});

test("each split accounts for 13 incidents and 18 quiet scenarios", () => {
  assert.equal(runs.length, 4);
  for (const run of runs) {
    for (const half of [false, true]) {
      const { missed, falsePages, correct } = result(run, half);
      assert.ok(missed >= 0 && missed <= 13);
      assert.ok(falsePages >= 0 && falsePages <= 18);
      assert.equal(correct, 13 - missed + 18 - falsePages);
    }
  }
  assert.deepEqual(runs.map(run => result(run, false).correct), [18, 26, 27, 26]);
  assert.deepEqual(runs.map(run => result(run, true).correct), [18, 27, 28, 28]);
  assert.deepEqual(result(runs[2], false), { correct: 27, missed: 4, falsePages: 0 });
  assert.deepEqual(result(runs[2], true), { correct: 28, missed: 2, falsePages: 1 });
});
