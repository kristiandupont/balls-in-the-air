import type { Context } from "@b9g/crank";
import { type Ball, calculateRadius } from "../model/index.ts";
import type { BallColors } from "./colors.ts";
import { ANIMATION_DURATIONS, CRESCENT_CONFIG } from "./config.ts";

const RADIUS_TRANSITION = `r ${ANIMATION_DURATIONS.RADIUS_TRANSITION}ms cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
const colorTransition = (property: string) =>
  `${property} ${ANIMATION_DURATIONS.COLOR_TRANSITION}ms ease-out`;

// Individual ball circle component with enter/exit animations
export function* BallCircle(
  this: Context,
  {
    ball,
    now,
    colors,
    shadowFilterId,
    crescentAngle,
    isSelected,
    onRegisterCrescent,
  }: {
    ball: Ball;
    now: number;
    colors: BallColors;
    // Id of the drop shadow <filter>, or null for no shadow
    shadowFilterId: string | null;
    crescentAngle: number;
    isSelected: boolean;
    onRegisterCrescent: (id: string, el: SVGCircleElement) => void;
  },
) {
  // Enter animation
  this.schedule(async (g: SVGGElement) => {
    const targetR = calculateRadius(ball, now);
    const circles = g.querySelectorAll("circle");
    circles.forEach((circle) => {
      circle.style.transition = "none";
      circle.setAttribute("r", "0");
    });
    void g.getBoundingClientRect(); // force reflow
    circles.forEach((circle, i) => {
      circle.style.transition = RADIUS_TRANSITION;
      if (i === 0) {
        // Outer border circle
        circle.setAttribute("r", String(targetR));
      } else if (i === 1) {
        // Moon base circle
        circle.setAttribute(
          "r",
          String(targetR * CRESCENT_CONFIG.MOON_BASE_SCALE),
        );
      } else {
        // Inner white circle
        circle.setAttribute(
          "r",
          String(targetR * CRESCENT_CONFIG.INNER_CIRCLE_SCALE),
        );
      }
    });
  });

  // Exit animation
  this.cleanup(async (g: SVGGElement) => {
    const circles = g.querySelectorAll("circle");
    circles.forEach((circle) => {
      circle.style.transition = `r ${ANIMATION_DURATIONS.ENTER_EXIT}ms ease-out, opacity ${ANIMATION_DURATIONS.ENTER_EXIT}ms ease-out`;
      circle.setAttribute("r", "0");
      (circle as SVGCircleElement).style.opacity = "0";
    });
    await new Promise((resolve) =>
      setTimeout(resolve, ANIMATION_DURATIONS.ENTER_EXIT),
    );
  });

  for ({
    ball,
    now,
    colors,
    shadowFilterId,
    crescentAngle,
    isSelected,
    onRegisterCrescent,
  } of this) {
    const radius = calculateRadius(ball, now);
    const strokeWidth = isSelected ? 6 : 4;

    // Offset at render time; the simulation tick updates it between renders
    const offsetDistance = radius * CRESCENT_CONFIG.OFFSET_DISTANCE;
    const offsetX = Math.cos(crescentAngle) * offsetDistance;
    const offsetY = Math.sin(crescentAngle) * offsetDistance;

    // Colours are set in the style rather than as presentation attributes,
    // so that values such as var(--name) are resolved by CSS in every
    // browser. Transitions run on the resolved colours. The shadow is an SVG
    // filter referenced by url(): WebKit does not apply CSS filter functions
    // such as drop-shadow() to elements inside an <svg>.
    yield (
      <g>
        {/* Outer border circle */}
        <circle
          r={radius}
          style={`fill: ${colors.surface}; stroke: ${colors.stroke}; stroke-width: ${strokeWidth}px;${
            shadowFilterId ? ` filter: url(#${shadowFilterId});` : ""
          } transition: ${RADIUS_TRANSITION}, ${colorTransition("fill")}, ${colorTransition("stroke")}, ${colorTransition("stroke-width")};`}
        />
        {/* Moon base circle - same colour as the border, mostly transparent */}
        <circle
          r={radius * CRESCENT_CONFIG.MOON_BASE_SCALE}
          opacity={CRESCENT_CONFIG.MOON_OPACITY}
          style={`fill: ${colors.stroke}; transition: ${RADIUS_TRANSITION};`}
        />
        {/* Inner circle in the surface colour - offset to create the crescent */}
        <circle
          cx={offsetX}
          cy={offsetY}
          r={radius * CRESCENT_CONFIG.INNER_CIRCLE_SCALE}
          style={`fill: ${colors.surface}; transition: ${RADIUS_TRANSITION}, ${colorTransition("fill")};`}
          ref={(el: SVGCircleElement | null) => {
            if (el) {
              onRegisterCrescent(ball.id, el);
            }
          }}
        />
      </g>
    );
  }
}
