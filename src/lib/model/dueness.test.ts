import { describe, expect, it } from "vitest";
import { dueProgress, dueTime, isOverdue, overdueBy } from "./dueness.ts";
import { DAY, NOW, testBall } from "./testBall.ts";

describe("dueness", () => {
  it("is due one frequency after the last bump", () => {
    expect(dueTime(testBall(3, 7))).toBe(NOW + 4 * DAY);
  });

  it("reports progress through the frequency", () => {
    expect(dueProgress(testBall(0, 10), NOW)).toBe(0);
    expect(dueProgress(testBall(5, 10), NOW)).toBe(0.5);
    expect(dueProgress(testBall(15, 10), NOW)).toBe(1.5);
  });

  it("counts a ball as overdue from its due time on", () => {
    const ball = testBall(7, 7);
    expect(isOverdue(ball, NOW - 1)).toBe(false);
    expect(isOverdue(ball, NOW)).toBe(true);
  });

  it("reports time left as a negative overdueBy", () => {
    expect(overdueBy(testBall(5, 7), NOW)).toBe(-2 * DAY);
    expect(overdueBy(testBall(9, 7), NOW)).toBe(2 * DAY);
  });
});
