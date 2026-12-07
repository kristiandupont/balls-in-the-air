import { describe, expect, it } from "vitest";
import {
  MAX_BALL_RADIUS,
  MIN_BALL_RADIUS,
  TARGET_BALL_RADIUS,
} from "./ball.ts";
import { calculateRadius } from "./radius.ts";
import { NOW, testBall } from "./testBall.ts";

describe("calculateRadius", () => {
  it("starts at the minimum radius right after a bump", () => {
    expect(calculateRadius(testBall(0, 7), NOW)).toBe(MIN_BALL_RADIUS);
  });

  it("reaches the target radius when the ball is due", () => {
    expect(calculateRadius(testBall(7, 7), NOW)).toBe(TARGET_BALL_RADIUS);
  });

  it("grows linearly in between", () => {
    expect(calculateRadius(testBall(3.5, 7), NOW)).toBe(
      (MIN_BALL_RADIUS + TARGET_BALL_RADIUS) / 2,
    );
  });

  it("keeps growing when overdue, up to the maximum", () => {
    const overdue = calculateRadius(testBall(8, 7), NOW);
    expect(overdue).toBeGreaterThan(TARGET_BALL_RADIUS);
    expect(overdue).toBeLessThan(MAX_BALL_RADIUS);
    expect(calculateRadius(testBall(70, 7), NOW)).toBe(MAX_BALL_RADIUS);
  });
});
