import { describe, expect, it } from "vitest";
import { dueTime, isOverdue } from "./dueness.ts";
import { nextDueTime, overdueBalls } from "./overdue.ts";
import { DAY, NOW, testBall } from "./testBall.ts";

describe("overdueBalls", () => {
  it("returns only overdue balls, the longest overdue first", () => {
    const slightly = testBall(8, 7, "slightly");
    const fresh = testBall(1, 7, "fresh");
    const very = testBall(30, 7, "very");
    expect(overdueBalls([slightly, fresh, very], NOW)).toEqual([very, slightly]);
  });

  it("returns an empty list when nothing is overdue", () => {
    expect(overdueBalls([testBall(1, 7)], NOW)).toEqual([]);
    expect(overdueBalls([], NOW)).toEqual([]);
  });
});

describe("nextDueTime", () => {
  it("returns the earliest due time among balls that are not overdue", () => {
    const balls = [testBall(1, 7), testBall(5, 7), testBall(30, 7)];
    expect(nextDueTime(balls, NOW)).toBe(NOW + 2 * DAY);
  });

  it("returns null when every ball is overdue or there are none", () => {
    expect(nextDueTime([testBall(30, 7)], NOW)).toBeNull();
    expect(nextDueTime([], NOW)).toBeNull();
  });

  it("returns a time at which the ball is overdue", () => {
    const ball = testBall(5, 7);
    const next = nextDueTime([ball], NOW)!;
    expect(next).toBe(dueTime(ball));
    expect(isOverdue(ball, next)).toBe(true);
    expect(nextDueTime([ball], next)).toBeNull();
  });
});
