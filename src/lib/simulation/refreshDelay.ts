import { type Ball, nextVisibleChange } from "../model/index.ts";
import { REFRESH_DELAY } from "./config.ts";

// Time from `now` until the earliest visible change of any ball, kept
// between REFRESH_DELAY.MIN and REFRESH_DELAY.MAX
export function refreshDelay(balls: readonly Ball[], now: number): number {
  let next = Infinity;
  for (const ball of balls) {
    next = Math.min(next, nextVisibleChange(ball, now));
  }
  return Math.min(
    Math.max(next - now, REFRESH_DELAY.MIN),
    REFRESH_DELAY.MAX,
  );
}
