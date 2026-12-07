import {
  type Ball,
  MIN_BALL_RADIUS,
  MAX_BALL_RADIUS,
  TARGET_BALL_RADIUS,
} from "./ball.ts";
import { dueProgress } from "./dueness.ts";

// A ball starts at MIN_BALL_RADIUS and grows linearly, reaching
// TARGET_BALL_RADIUS when its frequency has elapsed since the last bump.
export function calculateRadius(ball: Ball, now: number = Date.now()): number {
  return Math.min(
    MIN_BALL_RADIUS +
      dueProgress(ball, now) * (TARGET_BALL_RADIUS - MIN_BALL_RADIUS),
    MAX_BALL_RADIUS,
  );
}
