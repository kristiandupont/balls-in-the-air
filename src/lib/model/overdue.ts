import type { Ball } from "./ball.ts";
import { dueTime, isOverdue } from "./dueness.ts";

// The balls that are overdue at `now`, the longest overdue first
export function overdueBalls<T extends Ball>(
  balls: readonly T[],
  now: number = Date.now(),
): T[] {
  return balls
    .filter((ball) => isOverdue(ball, now))
    .sort((a, b) => dueTime(a) - dueTime(b));
}

// The earliest due time after `now` among the balls that are not yet
// overdue, or null if every ball is already overdue (or there are none). A
// notification can set one timer for this time instead of checking
// repeatedly.
export function nextDueTime(
  balls: readonly Ball[],
  now: number = Date.now(),
): number | null {
  let next: number | null = null;
  for (const ball of balls) {
    const due = dueTime(ball);
    if (due > now && (next === null || due < next)) {
      next = due;
    }
  }
  return next;
}
