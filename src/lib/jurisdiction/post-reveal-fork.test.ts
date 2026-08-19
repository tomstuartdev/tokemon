import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  describePostRevealFork,
  postRevealForkLayout,
  postRevealForkOptions,
  POST_REVEAL_FORK_SNAPSHOTS,
} from "./post-reveal-layout.ts";

describe("post-reveal fork layout", () => {
  it("buyback on → three-stack with retain, instant_sell, redeem", () => {
    assert.equal(postRevealForkLayout(true), "three-stack");
    assert.deepEqual(postRevealForkOptions(true), [
      "retain",
      "instant_sell",
      "redeem",
    ]);
  });

  it("buyback off → two-column with retain + redeem only (no disabled slot)", () => {
    assert.equal(postRevealForkLayout(false), "two-column");
    assert.deepEqual(postRevealForkOptions(false), ["retain", "redeem"]);
    assert.ok(!postRevealForkOptions(false).includes("instant_sell"));
  });

  it("matches golden snapshot for buyback-off", () => {
    const snap = describePostRevealFork(false);
    assert.deepEqual(snap, POST_REVEAL_FORK_SNAPSHOTS.buybackOff);
    assert.equal(snap.layout, "two-column");
    assert.deepEqual(snap.options, ["retain", "redeem"]);
    assert.equal(snap.buybackEnabled, false);
  });

  it("matches golden snapshot for buyback-on", () => {
    const snap = describePostRevealFork(true);
    assert.deepEqual(snap, POST_REVEAL_FORK_SNAPSHOTS.buybackOn);
    assert.equal(snap.layout, "three-stack");
    assert.deepEqual(snap.options, ["retain", "instant_sell", "redeem"]);
  });
});
