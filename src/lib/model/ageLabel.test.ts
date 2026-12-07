import { describe, expect, it } from "vitest";
import { ageLabel } from "./ageLabel.ts";
import { DAY, NOW, testBall } from "./testBall.ts";

const HOUR = DAY / 24;

describe("ageLabel", () => {
  it("is not shown on small balls", () => {
    expect(ageLabel(testBall(1, 30), NOW)).toBeNull();
  });

  it("counts the time since the last bump until the ball is due", () => {
    expect(ageLabel(testBall(5, 7), NOW)).toBe("5d ago");
  });

  it("counts the time overdue after that", () => {
    expect(ageLabel(testBall(7, 7), NOW)).toBe("due now");
    expect(ageLabel(testBall(10, 7), NOW)).toBe("3d overdue");
  });

  it("is not shown in the first hour after a bump, however large the ball", () => {
    // A 30-minute frequency reaches the maximum radius in 40 minutes
    const ball = { ...testBall(0, 30 / (24 * 60)), lastBumped: NOW - 50 * 60 * 1000 };
    expect(ageLabel(ball, NOW)).toBeNull();
    expect(ageLabel(ball, NOW + 10 * 60 * 1000)).toBe("due now");
    expect(ageLabel(ball, NOW + HOUR)).toBe("1h overdue");
  });
});
