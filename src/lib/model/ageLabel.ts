import {
  AGE_LABEL_MIN_RADIUS,
  type Ball,
  MILLISECONDS_PER_HOUR as HOUR,
} from "./ball.ts";
import { isOverdue, overdueBy } from "./dueness.ts";
import { formatDurationShort, formatRelativeTimeShort } from "./formatTime.ts";
import { calculateRadius } from "./radius.ts";

// The line drawn under a ball's name: "3d ago" until the ball is due, "due
// now" in the first hour after that, then "3d overdue". null when the ball is
// smaller than AGE_LABEL_MIN_RADIUS, or was bumped less than an hour ago
// (it would read "just now", which is noise).
export function ageLabel(ball: Ball, now: number = Date.now()): string | null {
  if (
    calculateRadius(ball, now) < AGE_LABEL_MIN_RADIUS ||
    now - ball.lastBumped < HOUR
  ) {
    return null;
  }
  if (!isOverdue(ball, now)) {
    return formatRelativeTimeShort(ball.lastBumped, now);
  }
  const over = overdueBy(ball, now);
  return over < HOUR ? "due now" : `${formatDurationShort(over)} overdue`;
}
