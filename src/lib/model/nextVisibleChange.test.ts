import { describe, expect, it } from "vitest";
import { ageLabel } from "./ageLabel.ts";
import {
  MAX_BALL_RADIUS,
  MIN_BALL_RADIUS,
  TARGET_BALL_RADIUS,
} from "./ball.ts";
import { dueTime, isOverdue } from "./dueness.ts";
import { nextVisibleChange, VISIBLE_RADIUS_CHANGE } from "./nextVisibleChange.ts";
import { calculateRadius } from "./radius.ts";
import { DAY, NOW, testBall } from "./testBall.ts";

const HOUR = DAY / 24;
const MINUTE = HOUR / 60;

// A ball due `minutesLeft` minutes after NOW (negative: overdue), with a
// one-year frequency, so it grows by half a pixel only every 1.4 days and
// the other kinds of change come first
function slowBall(minutesLeft: number) {
  const frequencyDays = 365.5;
  return {
    ...testBall(0, frequencyDays),
    lastBumped: NOW - frequencyDays * DAY + minutesLeft * MINUTE,
  };
}

describe("nextVisibleChange", () => {
  it("is when a just-bumped ball has grown by half a pixel", () => {
    const ball = testBall(0, 7);
    const next = nextVisibleChange(ball, NOW);
    const perMs = (TARGET_BALL_RADIUS - MIN_BALL_RADIUS) / (7 * DAY);
    expect(next).toBeCloseTo(NOW + VISIBLE_RADIUS_CHANGE / perMs, 0);
    expect(calculateRadius(ball, next) - MIN_BALL_RADIUS).toBeCloseTo(
      VISIBLE_RADIUS_CHANGE,
    );
  });

  it("is the due time for a ball about to become overdue", () => {
    const ball = slowBall(10);
    const next = nextVisibleChange(ball, NOW);
    expect(next).toBe(dueTime(ball));
    expect(isOverdue(ball, next)).toBe(true);
    expect(ageLabel(ball, next)).toBe("due now");
  });

  it("follows only the age label once the ball is at the maximum radius", () => {
    // Overdue by exactly 63 days: "9w overdue", which is counted in days
    const ball = testBall(70, 7);
    expect(calculateRadius(ball, NOW)).toBe(MAX_BALL_RADIUS);
    expect(nextVisibleChange(ball, NOW)).toBe(NOW + DAY);
  });

  it("is when the label goes from minutes to hours", () => {
    // "due now" covers the first hour overdue; then the label counts hours
    const ball = slowBall(-30);
    expect(ageLabel(ball, NOW)).toBe("due now");
    const next = nextVisibleChange(ball, NOW);
    expect(next).toBe(NOW + 30 * MINUTE);
    expect(ageLabel(ball, next)).toBe("1h overdue");
  });

  it("is when the label goes from hours to days", () => {
    const ball = slowBall(-(23 * 60 + 50));
    expect(ageLabel(ball, NOW)).toBe("23h overdue");
    const next = nextVisibleChange(ball, NOW);
    expect(next).toBe(NOW + 10 * MINUTE);
    expect(ageLabel(ball, next)).toBe("1d overdue");
  });

  it("is when the label appears on a large ball bumped less than an hour ago", () => {
    // A 30-minute frequency is at the maximum radius after 40 minutes
    const ball = { ...testBall(0, 30 / (24 * 60)), lastBumped: NOW - 50 * MINUTE };
    expect(calculateRadius(ball, NOW)).toBe(MAX_BALL_RADIUS);
    expect(nextVisibleChange(ball, NOW)).toBe(NOW + 10 * MINUTE);
  });

  it("is when a growing ball becomes large enough to show its label", () => {
    // 79.9px: the label threshold (80px) comes before the next half pixel
    const frequencyDays = 365;
    const progress = (79.9 - MIN_BALL_RADIUS) / (TARGET_BALL_RADIUS - MIN_BALL_RADIUS);
    const ball = { ...testBall(0, frequencyDays), lastBumped: NOW - progress * frequencyDays * DAY };
    const next = nextVisibleChange(ball, NOW);
    expect(ageLabel(ball, NOW)).toBeNull();
    expect(ageLabel(ball, next + 1)).not.toBeNull();
    expect(calculateRadius(ball, next)).toBeCloseTo(80);
  });

  it("is always after now", () => {
    for (const ball of [testBall(0, 7), testBall(7, 7), testBall(70, 7), slowBall(0)]) {
      expect(nextVisibleChange(ball, NOW)).toBeGreaterThan(NOW);
    }
  });
});
