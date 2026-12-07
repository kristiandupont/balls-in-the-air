import { type Ball, MILLISECONDS_PER_DAY } from "./ball.ts";

export const NOW = Date.UTC(2026, 0, 15, 12);
export const DAY = MILLISECONDS_PER_DAY;

// A ball last bumped `daysAgo` days before NOW
export function testBall(
  daysAgo: number,
  frequencyDays: number,
  id = `ball-${daysAgo}-${frequencyDays}`,
): Ball {
  return { id, name: id, lastBumped: NOW - daysAgo * DAY, frequencyDays };
}
