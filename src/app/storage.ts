import {
  type Ball,
  DEFAULT_FREQUENCY_DAYS,
  MILLISECONDS_PER_DAY,
  MIN_BALL_RADIUS,
  TARGET_BALL_RADIUS,
} from "balls-in-the-air/model";

// Shape of balls stored by earlier versions: growthRate came before
// frequencyDays, and simulation positions (x, y, vx, ...) were saved too.
type StoredBall = Partial<Ball> & { id: string; growthRate?: number };

const STORAGE_KEY = "balls-data";

const DEFAULT_BALLS: Ball[] = [
  {
    id: "1",
    name: "Clean coffee grinder",
    lastBumped: Date.now() - 15 * MILLISECONDS_PER_DAY, // 15 days ago
    frequencyDays: 60,
  },
  {
    id: "2",
    name: "Water plants",
    lastBumped: Date.now() - 5 * MILLISECONDS_PER_DAY, // 5 days ago
    frequencyDays: 7,
  },
  {
    id: "3",
    name: "Review finances",
    lastBumped: Date.now() - 20 * MILLISECONDS_PER_DAY, // 20 days ago
    frequencyDays: 30,
  },
];

// Converts px/day growth into the number of days needed to reach
// TARGET_BALL_RADIUS, so migrated balls keep the size they have today.
function growthRateToFrequencyDays(growthRate: number): number {
  return (TARGET_BALL_RADIUS - MIN_BALL_RADIUS) / growthRate;
}

const isPositiveNumber = (value: unknown): value is number =>
  typeof value === "number" && isFinite(value) && value > 0;

// Copies only the Ball fields, so positions saved by earlier versions are
// dropped on the next save
function migrateBall(stored: StoredBall): Ball {
  const frequencyDays = isPositiveNumber(stored.frequencyDays)
    ? stored.frequencyDays
    : isPositiveNumber(stored.growthRate)
      ? growthRateToFrequencyDays(stored.growthRate)
      : DEFAULT_FREQUENCY_DAYS;

  const ball: Ball = {
    id: stored.id,
    name: stored.name ?? "",
    lastBumped: stored.lastBumped ?? Date.now(),
    frequencyDays,
  };
  if (stored.hue !== undefined) ball.hue = stored.hue;
  if (stored.textScale !== undefined) ball.textScale = stored.textScale;
  return ball;
}

export function loadBalls(): Ball[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return (JSON.parse(stored) as StoredBall[]).map(migrateBall);
    }
  } catch (error) {
    console.error("Failed to load balls from localStorage:", error);
  }
  return DEFAULT_BALLS;
}

export function saveBalls(balls: Ball[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(balls));
  } catch (error) {
    console.error("Failed to save balls to localStorage:", error);
  }
}
