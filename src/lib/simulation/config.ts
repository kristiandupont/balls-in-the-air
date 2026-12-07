// Visual constants
export const CRESCENT_CONFIG = {
  MOON_BASE_SCALE: 0.95,
  INNER_CIRCLE_SCALE: 0.92,
  OFFSET_DISTANCE: 0.03,
  MOON_OPACITY: 0.15,
  INITIAL_ANGLE_DEG: 45,
} as const;

export const BALL_TEXT_CONFIG = {
  // Balls with at least this radius also show when they were last bumped
  AGE_LABEL_MIN_RADIUS: 80,
  AGE_LABEL_SCALE: 0.5,
  AGE_LABEL_MIN_SIZE: 6,
  AGE_LABEL_OPACITY: 0.6,
  OVERDUE_LABEL_OPACITY: 0.9,
} as const;

export const ANIMATION_DURATIONS = {
  ENTER_EXIT: 300,
  RADIUS_TRANSITION: 300,
  COLOR_TRANSITION: 200,
} as const;

export const SIMULATION_CONFIG = {
  COLLISION_PADDING: 2,
  CENTER_STRENGTH: 0.05,
  CHARGE_STRENGTH: -30,
  BOUNDARY_PADDING: 10,
  ALPHA_DECAY: 0.001,
  VELOCITY_DECAY: 0.8,
  CRESCENT_MIN_DISTANCE: 0.1,
  CRESCENT_SPEED_FACTOR: 0.02,
  CRESCENT_MAX_SPEED: 0.3,
} as const;

// How often the simulation re-renders so that balls grow (ms)
export const GROWTH_REFRESH_INTERVAL = 300;
