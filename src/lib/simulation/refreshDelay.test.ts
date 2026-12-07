import { describe, expect, it } from "vitest";
import { nextVisibleChange } from "../model/index.ts";
import { DAY, NOW, testBall } from "../model/testBall.ts";
import { REFRESH_DELAY } from "./config.ts";
import { refreshDelay } from "./refreshDelay.ts";

describe("refreshDelay", () => {
  it("waits for the earliest change among the balls", () => {
    const fast = testBall(0, 7);
    const slow = testBall(0, 30);
    expect(refreshDelay([slow, fast], NOW)).toBe(
      nextVisibleChange(fast, NOW) - NOW,
    );
  });

  it("waits at least REFRESH_DELAY.MIN", () => {
    // A one-minute frequency grows half a pixel in a fraction of a second
    const ball = testBall(0, 1 / (24 * 60));
    expect(nextVisibleChange(ball, NOW) - NOW).toBeLessThan(REFRESH_DELAY.MIN);
    expect(refreshDelay([ball], NOW)).toBe(REFRESH_DELAY.MIN);
  });

  it("waits at most REFRESH_DELAY.MAX", () => {
    // Overdue by 63 days: the label next changes in a day
    expect(refreshDelay([testBall(70, 7)], NOW)).toBe(REFRESH_DELAY.MAX);
    expect(refreshDelay([], NOW)).toBe(REFRESH_DELAY.MAX);
    expect(DAY).toBeGreaterThan(REFRESH_DELAY.MAX);
  });
});
