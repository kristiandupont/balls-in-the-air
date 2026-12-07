import type { Context } from "@b9g/crank";
import { TaskController } from "./TaskController";

// Container component that handles resizing and passes dimensions to controller
export function* TaskArena(this: Context) {
  let containerRef: HTMLDivElement | null = null;
  let dimensions = { width: 800, height: 600 };
  let resizeObserver: ResizeObserver | null = null;

  const updateDimensions = () =>
    this.refresh(() => {
      if (containerRef) {
        const rect = containerRef.getBoundingClientRect();
        const newWidth = rect.width || 800;
        const newHeight = rect.height || 600;
        if (newWidth !== dimensions.width || newHeight !== dimensions.height) {
          dimensions = {
            width: newWidth,
            height: newHeight,
          };
        }
      }
    });

  for ({} of this) {
    yield (
      <div style="width: 100%; height: 100%;">
        <div
          ref={(el: HTMLDivElement | null) => {
            if (el) {
              containerRef = el;
              updateDimensions();

              if (!resizeObserver) {
                resizeObserver = new ResizeObserver(() => {
                  updateDimensions();
                });
                resizeObserver.observe(el);
              }
            }
          }}
          style="width: 100%; height: 100%;"
        >
          <TaskController width={dimensions.width} height={dimensions.height} />
        </div>
      </div>
    );
  }

  if (resizeObserver) {
    (resizeObserver as ResizeObserver).disconnect();
  }
}
