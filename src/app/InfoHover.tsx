import type { Context } from "@b9g/crank";

interface InfoHoverProps {
  text: string;
}

export function* InfoHover(this: Context, { text }: InfoHoverProps) {
  let isHovered = false;

  const handleMouseEnter = () =>
    this.refresh(() => {
      isHovered = true;
    });

  const handleMouseLeave = () =>
    this.refresh(() => {
      isHovered = false;
    });

  for ({ text } of this) {
    yield (
      <div class="info-hover">
        {/* Info icon */}
        <div
          class="info-icon"
          onmouseenter={handleMouseEnter}
          onmouseleave={handleMouseLeave}
        >
          i
        </div>

        {/* Hover tooltip */}
        {isHovered && (
          <div class="info-tooltip">
            <div class="info-tooltip-body">
              {text}
              {/* Arrow pointing down */}
              <div class="info-tooltip-arrow"></div>
            </div>
          </div>
        )}
      </div>
    );
  }
}
