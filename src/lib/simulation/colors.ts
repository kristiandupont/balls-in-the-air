import { type Ball, DEFAULT_HUE, isOverdue } from "../model/index.ts";

// The colours of one ball. Each value is used as given in an SVG inline
// style, so any CSS colour works, including var(--name) and currentColor.
export interface BallColors {
  // The ball's face: the outer circle and the inner circle of the crescent
  surface: string;
  // The outline, and the crescent at 15% opacity
  stroke: string;
  // The name and the age label
  text: string;
}

export interface BallColorState {
  selected: boolean;
  // The ball's frequency has elapsed since it was last bumped (isOverdue)
  overdue: boolean;
}

export type BallColorFunction<T extends Ball = Ball> = (
  ball: T,
  state: BallColorState,
) => BallColors;

// The colours BallArena uses when it is given no `colors` prop: the ball's
// hue, darker when selected, on white, or on a light tint of the hue when
// overdue
export function defaultBallColors(
  ball: Ball,
  { selected, overdue }: BallColorState,
): BallColors {
  const hue = ball.hue ?? DEFAULT_HUE;
  // An overdue ball is filled with a light tint of its own hue instead of
  // white, so it reads as "full" without losing the color it was given
  const surface = overdue ? `hsl(${hue}, 85%, 94%)` : "white";

  if (selected) {
    // Darker version when selected
    return {
      stroke: `hsl(${hue}, 75%, 45%)`,
      text: `hsl(${hue}, 75%, 45%)`,
      surface,
    };
  }

  return {
    stroke: `hsl(${hue}, 75%, 30%)`,
    text: `hsl(${hue}, 75%, 35%)`,
    surface,
  };
}

// Calls the colour function with the ball's state at `now`
export function resolveBallColors<T extends Ball>(
  ball: T,
  selected: boolean,
  now: number,
  colors: BallColorFunction<T> = defaultBallColors,
): BallColors {
  return colors(ball, { selected, overdue: isOverdue(ball, now) });
}
