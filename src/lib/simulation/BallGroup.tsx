import type { Context } from "@b9g/crank";
import { type Ball, calculateRadius } from "../model/index.ts";
import { BallText } from "./BallText.tsx";
import { BallCircle } from "./BallCircle.tsx";
import type { BallColors } from "./colors.ts";

// Individual ball group component
export function* BallGroup(
  this: Context,
  {
    ball,
    now,
    colors,
    shadowFilterId,
    x,
    y,
    crescentAngle,
    clipId,
    isSelected,
    onRegister,
    onRegisterCrescent,
  }: {
    ball: Ball;
    // Time of this render; radius and age label are computed for it
    now: number;
    colors: BallColors;
    // Id of the drop shadow <filter>, or null for no shadow
    shadowFilterId: string | null;
    // Position at render time; the simulation updates it between renders
    x: number;
    y: number;
    crescentAngle: number;
    clipId: string;
    isSelected: boolean;
    onRegister: (id: string, el: SVGGElement) => void;
    onRegisterCrescent: (id: string, el: SVGCircleElement) => void;
  },
) {
  // Track if this is the first render for the ref callback
  let isFirstRender = true;

  for ({
    ball,
    now,
    colors,
    shadowFilterId,
    x,
    y,
    crescentAngle,
    clipId,
    isSelected,
    onRegister,
    onRegisterCrescent,
  } of this) {
    const shouldCallRegister = isFirstRender;
    isFirstRender = false;

    yield (
      <g
        class="ball"
        style="cursor: grab;"
        transform={`translate(${x},${y})`}
        ref={(el: SVGGElement | null) => {
          if (el && shouldCallRegister) {
            onRegister(ball.id, el);
          }
        }}
      >
        <clipPath id={clipId}>
          <circle r={calculateRadius(ball, now)} />
        </clipPath>
        <BallCircle
          ball={ball}
          now={now}
          colors={colors}
          shadowFilterId={shadowFilterId}
          crescentAngle={crescentAngle}
          isSelected={isSelected}
          onRegisterCrescent={onRegisterCrescent}
        />
        <BallText ball={ball} now={now} color={colors.text} clipId={clipId} />
      </g>
    );
  }
}
