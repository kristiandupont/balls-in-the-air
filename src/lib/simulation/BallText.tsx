import type { Context } from "@b9g/crank";
import { type Ball, ageLabel, calculateRadius, isOverdue } from "../model/index.ts";
import { ANIMATION_DURATIONS, BALL_TEXT_CONFIG } from "./config.ts";

const LINE_HEIGHT = 1.2;

function calculateTextSize(ball: Ball, now: number): number {
  const radius = calculateRadius(ball, now);
  const lines = ball.name.split("\n");
  const lineCount = lines.length;
  const longestLine = Math.max(...lines.map((line) => line.length), 1);

  // Base size: proportion of radius
  let baseSize = radius * 0.35;

  // Adjust for text length - longer text needs smaller font
  // Assume ~0.6 * fontSize per character width
  const estimatedTextWidth = longestLine * 0.6;
  const availableWidth = radius * 1.6; // Ball diameter minus some padding
  if (estimatedTextWidth > availableWidth / baseSize) {
    baseSize = availableWidth / estimatedTextWidth;
  }

  // Adjust for line count - more lines need smaller font
  const totalTextHeight = lineCount * LINE_HEIGHT;
  const availableHeight = radius * 1.6; // Ball diameter minus some padding
  if (totalTextHeight > availableHeight / baseSize) {
    baseSize = availableHeight / totalTextHeight;
  }

  // Apply user's text scale preference
  const textScale = ball.textScale ?? 1.0;
  const finalSize = baseSize * textScale;

  // Minimum size for readability
  return Math.max(2, finalSize);
}

export function renderBallText(ball: Ball, now: number) {
  const fontSize = calculateTextSize(ball, now);
  const lines = ball.name.split("\n");
  const lineHeightPx = fontSize * LINE_HEIGHT;

  const label = ageLabel(ball, now);
  const withAge = label !== null;
  const overdue = isOverdue(ball, now);
  const ageSize = Math.max(
    BALL_TEXT_CONFIG.AGE_LABEL_MIN_SIZE,
    fontSize * BALL_TEXT_CONFIG.AGE_LABEL_SCALE,
  );
  const ageOffset = ageSize * 1.8;

  // Center the name lines and the age label together as one block
  const blockHeight =
    (lines.length - 1) * lineHeightPx + (withAge ? ageOffset : 0);
  const startY = -blockHeight / 2;

  const nameLines = lines.map((line, i) => (
    <tspan x={0} y={startY + i * lineHeightPx}>
      {line}
    </tspan>
  ));

  if (!withAge) {
    return nameLines;
  }

  return [
    ...nameLines,
    <tspan
      x={0}
      y={startY + (lines.length - 1) * lineHeightPx + ageOffset}
      style={`font-size: ${ageSize}px; font-weight: ${
        overdue ? 700 : 400
      }; opacity: ${
        overdue
          ? BALL_TEXT_CONFIG.OVERDUE_LABEL_OPACITY
          : BALL_TEXT_CONFIG.AGE_LABEL_OPACITY
      };`}
    >
      {label}
    </tspan>,
  ];
}

// Individual ball text component
export function* BallText(
  this: Context,
  {
    ball,
    now,
    color,
    clipId,
  }: {
    ball: Ball;
    now: number;
    // Any CSS colour, used in the style
    color: string;
    clipId: string;
  },
) {
  // Enter animation
  this.schedule(async (text: SVGTextElement) => {
    text.style.transition = "none";
    text.style.opacity = "0";
    void text.getBoundingClientRect(); // force reflow
    text.style.transition = `opacity ${ANIMATION_DURATIONS.ENTER_EXIT}ms ease-out`;
    text.style.opacity = "1";
  });

  // Exit animation
  this.cleanup(async (text: SVGTextElement) => {
    text.style.transition = `opacity ${ANIMATION_DURATIONS.ENTER_EXIT}ms ease-out`;
    text.style.opacity = "0";
    await new Promise((resolve) =>
      setTimeout(resolve, ANIMATION_DURATIONS.ENTER_EXIT),
    );
  });

  for ({ ball, now, color, clipId } of this) {
    const fontSize = calculateTextSize(ball, now);

    yield (
      <text
        text-anchor="middle"
        dominant-baseline="central"
        clip-path={`url(#${clipId})`}
        style={`pointer-events: none; fill: ${color}; font-weight: 600; font-size: ${fontSize}px; transition: fill ${ANIMATION_DURATIONS.COLOR_TRANSITION}ms ease-out, font-size ${ANIMATION_DURATIONS.RADIUS_TRANSITION}ms cubic-bezier(0.68, -0.55, 0.265, 1.55);`}
      >
        {renderBallText(ball, now)}
      </text>
    );
  }
}
