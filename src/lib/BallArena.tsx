import type { Context } from "@b9g/crank";
import type { Ball } from "./model/index.ts";
import type { BallColorFunction } from "./simulation/colors.ts";
import { BallSimulation } from "./simulation/BallSimulation.tsx";

export interface BallArenaProps<T extends Ball> {
  balls: T[];
  // Id of the ball to draw as selected
  selectedId?: string | null;
  onBallClick?: (ball: T) => void;
  // Called for clicks on the arena outside the balls
  onBackgroundClick?: () => void;
  // Colours for each ball. Called on every render with the ball and whether
  // it is selected and overdue. Any CSS colour works, including var(--name).
  // Default: defaultBallColors
  colors?: BallColorFunction<T>;
  // Draws a drop shadow around each ball. Default: true
  shadow?: boolean;
}

// Renders the balls and runs the physics simulation. Fills its parent element
// and follows its size. Has no background, so whatever is behind it shows
// through, and sets no font family, so the text uses the page's font.
export function* BallArena<T extends Ball>(
  this: Context,
  { balls, selectedId, onBallClick, onBackgroundClick, colors, shadow }: BallArenaProps<T>,
) {
  let dimensions = { width: 800, height: 600 };
  let resizeObserver: ResizeObserver | null = null;

  const updateDimensions = (el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    const width = rect.width || 800;
    const height = rect.height || 600;
    if (width !== dimensions.width || height !== dimensions.height) {
      this.refresh(() => {
        dimensions = { width, height };
      });
    }
  };

  this.cleanup(() => {
    resizeObserver?.disconnect();
  });

  for ({ balls, selectedId, onBallClick, onBackgroundClick, colors, shadow } of this) {
    yield (
      <div
        style="width: 100%; height: 100%;"
        ref={(el: HTMLDivElement | null) => {
          if (el && !resizeObserver) {
            updateDimensions(el);
            resizeObserver = new ResizeObserver(() => updateDimensions(el));
            resizeObserver.observe(el);
          }
        }}
      >
        <BallSimulation
          balls={balls}
          width={dimensions.width}
          height={dimensions.height}
          selectedId={selectedId}
          onBallClick={onBallClick}
          onBackgroundClick={onBackgroundClick}
          colors={colors}
          shadow={shadow}
        />
      </div>
    );
  }
}
