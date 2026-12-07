import type { Context } from "@b9g/crank";
import type { Ball } from "./model/index.ts";
import { BallSimulation } from "./simulation/BallSimulation.tsx";

export interface BallArenaProps<T extends Ball> {
  balls: T[];
  // Id of the ball to draw as selected
  selectedId?: string | null;
  onBallClick?: (ball: T) => void;
  // Called for clicks on the arena outside the balls
  onBackgroundClick?: () => void;
}

// Renders the balls and runs the physics simulation. Fills its parent element
// and follows its size. Has no background, so whatever is behind it shows
// through.
export function* BallArena<T extends Ball>(
  this: Context,
  { balls, selectedId, onBallClick, onBackgroundClick }: BallArenaProps<T>,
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

  for ({ balls, selectedId, onBallClick, onBackgroundClick } of this) {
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
        />
      </div>
    );
  }
}
