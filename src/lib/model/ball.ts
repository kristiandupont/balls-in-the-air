// The data the renderer needs for one ball. Hosts can pass objects with more
// fields; the renderer reads only these.
export interface Ball {
  id: string;
  name: string;
  lastBumped: number; // timestamp
  frequencyDays: number; // days until the ball reaches TARGET_BALL_RADIUS
  hue?: number; // 0-360, defaults to DEFAULT_HUE (blue)
  textScale?: number; // 0.5-2.0, multiplier for auto-calculated text size
}

export const MIN_BALL_RADIUS = 20;
export const MAX_BALL_RADIUS = 200;
// Radius a ball has reached when its frequency has elapsed
export const TARGET_BALL_RADIUS = 150;
// Balls with at least this radius also show when they were last bumped
export const AGE_LABEL_MIN_RADIUS = 80;
export const DEFAULT_FREQUENCY_DAYS = 30;
export const DEFAULT_HUE = 210;
export const MILLISECONDS_PER_HOUR = 1000 * 60 * 60;
export const MILLISECONDS_PER_DAY = MILLISECONDS_PER_HOUR * 24;
