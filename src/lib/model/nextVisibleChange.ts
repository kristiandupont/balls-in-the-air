import {
  AGE_LABEL_MIN_RADIUS,
  type Ball,
  MAX_BALL_RADIUS,
  MILLISECONDS_PER_DAY as DAY,
  MILLISECONDS_PER_HOUR as HOUR,
  MIN_BALL_RADIUS,
  TARGET_BALL_RADIUS,
} from "./ball.ts";
import { ageLabel } from "./ageLabel.ts";
import { dueTime, isOverdue } from "./dueness.ts";
import { calculateRadius } from "./radius.ts";

// A radius change smaller than this (in pixels) is not worth a re-render
export const VISIBLE_RADIUS_CHANGE = 0.5;

// Time at which the ball has grown to `radius`. calculateRadius solved for
// the time, without the cap at MAX_BALL_RADIUS.
function timeAtRadius(ball: Ball, radius: number): number {
  return (
    ball.lastBumped +
    ((radius - MIN_BALL_RADIUS) / (TARGET_BALL_RADIUS - MIN_BALL_RADIUS)) *
      ball.frequencyDays *
      DAY
  );
}

// The age label counts whole hours for the first day after `origin` and
// whole days after that ("5h", "3d"; weeks, months and years are whole days
// too). Returns the next time after `now` at which that count increases.
function nextLabelTick(origin: number, now: number): number {
  const elapsed = now - origin;
  if (elapsed < 0) return origin;
  const unit = elapsed < DAY ? HOUR : DAY;
  return origin + (Math.floor(elapsed / unit) + 1) * unit;
}

// The earliest time after `now` at which the ball looks different: its
// radius has changed by VISIBLE_RADIUS_CHANGE, its age label appears or its
// text changes, or it becomes overdue. A ball at MAX_BALL_RADIUS still
// shows an age label that counts up, so the result is finite for any ball
// with a positive frequency; Infinity means nothing will change.
export function nextVisibleChange(
  ball: Ball,
  now: number = Date.now(),
): number {
  const candidates: number[] = [];

  const radius = calculateRadius(ball, now);
  if (radius < MAX_BALL_RADIUS) {
    candidates.push(
      Math.min(
        timeAtRadius(ball, radius + VISIBLE_RADIUS_CHANGE),
        timeAtRadius(ball, MAX_BALL_RADIUS),
      ),
    );
    if (radius < AGE_LABEL_MIN_RADIUS) {
      candidates.push(timeAtRadius(ball, AGE_LABEL_MIN_RADIUS));
    }
  }

  const overdue = isOverdue(ball, now);
  if (!overdue) {
    candidates.push(dueTime(ball));
  }

  if (ageLabel(ball, now) !== null) {
    candidates.push(nextLabelTick(overdue ? dueTime(ball) : ball.lastBumped, now));
  } else if (radius >= AGE_LABEL_MIN_RADIUS) {
    // Large enough, but bumped less than an hour ago
    candidates.push(ball.lastBumped + HOUR);
  }

  const future = candidates.filter((t) => Number.isFinite(t) && t > now);
  return future.length > 0 ? Math.min(...future) : Infinity;
}
