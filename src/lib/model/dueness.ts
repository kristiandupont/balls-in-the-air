import { MILLISECONDS_PER_DAY, type Ball } from "./ball.ts";

// Time at which the ball's frequency has elapsed since the last bump
export function dueTime(ball: Ball): number {
  return ball.lastBumped + ball.frequencyDays * MILLISECONDS_PER_DAY;
}

// 0 at the last bump, 1 when the ball is due, above 1 when overdue
export function dueProgress(ball: Ball, now: number = Date.now()): number {
  return (now - ball.lastBumped) / (ball.frequencyDays * MILLISECONDS_PER_DAY);
}

// A ball counts as overdue from its due time on, so a timer set for
// nextDueTime() finds it overdue when it fires
export function isOverdue(ball: Ball, now: number = Date.now()): boolean {
  return now >= dueTime(ball);
}

// Positive when overdue, negative while the ball still has time left
export function overdueBy(ball: Ball, now: number = Date.now()): number {
  return now - dueTime(ball);
}
