import type { Context } from "@b9g/crank";
import { drag as d3Drag } from "d3-drag";
import { select } from "d3-selection";
import type { Simulation } from "d3-force";
import { type Ball, calculateRadius } from "../model/index.ts";
import {
  createForceSimulation,
  updateCollisionRadii,
} from "./createForceSimulation.tsx";
import { CRESCENT_CONFIG } from "./config.ts";
import { type BallColorFunction, resolveBallColors } from "./colors.ts";
import { refreshDelay } from "./refreshDelay.ts";
import { updateCrescentAngle } from "./updateCrescentAngle.tsx";
import { BallGroup } from "./BallGroup.tsx";
import type { SimNode } from "./SimNode.ts";

export interface BallSimulationProps<T extends Ball> {
  balls: T[];
  width: number;
  height: number;
  selectedId?: string | null;
  onBallClick?: (ball: T) => void;
  onBackgroundClick?: () => void;
  colors?: BallColorFunction<T>;
  shadow?: boolean;
}

// A radius change between two renders larger than this means the ball was
// bumped or its frequency was edited, or the page was hidden for a while,
// and the simulation is restarted so the other balls move out of the way.
// While the page is visible, growth over time changes the radius by about
// VISIBLE_RADIUS_CHANGE (half a pixel) per render.
const RADIUS_JUMP = 1;

// Makes clipPath ids unique when several simulations are on one page
let instanceCount = 0;

export function* BallSimulation<T extends Ball>(
  this: Context,
  {
    balls,
    width,
    height,
    selectedId,
    onBallClick,
    onBackgroundClick,
    colors,
    shadow = true,
  }: BallSimulationProps<T>,
) {
  const idPrefix = `balls-in-the-air-${++instanceCount}`;
  const clipIdPrefix = `${idPrefix}-clip-`;
  const shadowFilterId = `${idPrefix}-shadow`;
  let clipIdCount = 0;

  const nodes = new Map<string, SimNode<T>>();
  const ballElements = new Map<string, SVGGElement>();
  const crescentElements = new Map<string, SVGCircleElement>();
  let forceSimulation: Simulation<SimNode, undefined> | null = null;
  let isDragging = false;
  let dragDistance = 0;
  let dragStartTime = 0;
  let justClickedBall = false;

  // Creates nodes for new balls, removes nodes for balls that are gone, and
  // stores the latest ball data and radius on the others. Returns true when
  // the simulation has to be restarted.
  const syncNodes = (now: number): boolean => {
    let changed = false;
    const currentIds = new Set<string>();

    for (const ball of balls) {
      currentIds.add(ball.id);
      const radius = calculateRadius(ball, now);
      const node = nodes.get(ball.id);

      if (node) {
        if (Math.abs(radius - node.radius) > RADIUS_JUMP) changed = true;
        node.ball = ball;
        node.radius = radius;
      } else {
        const x = width / 2 + (Math.random() - 0.5) * 100;
        const y = height / 2 + (Math.random() - 0.5) * 100;
        nodes.set(ball.id, {
          id: ball.id,
          ball,
          radius,
          clipId: `${clipIdPrefix}${++clipIdCount}`,
          x,
          y,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          crescent: {
            angle: CRESCENT_CONFIG.INITIAL_ANGLE_DEG * (Math.PI / 180),
            prevX: x,
            prevY: y,
          },
        });
        changed = true;
      }
    }

    for (const id of nodes.keys()) {
      if (!currentIds.has(id)) {
        nodes.delete(id);
        ballElements.delete(id);
        crescentElements.delete(id);
        changed = true;
      }
    }

    return changed;
  };

  // Updates positions and crescent angles directly on the DOM elements, so
  // the simulation does not re-render the component on every tick
  const tick = () => {
    for (const node of nodes.values()) {
      const x = node.x ?? 0;
      const y = node.y ?? 0;

      ballElements.get(node.id)?.setAttribute("transform", `translate(${x},${y})`);

      const crescentEl = crescentElements.get(node.id);
      if (crescentEl) {
        updateCrescentAngle(node.crescent, x, y);
        const offsetDistance = node.radius * CRESCENT_CONFIG.OFFSET_DISTANCE;
        crescentEl.setAttribute(
          "cx",
          String(Math.cos(node.crescent.angle) * offsetDistance),
        );
        crescentEl.setAttribute(
          "cy",
          String(Math.sin(node.crescent.angle) * offsetDistance),
        );
      }
    }
  };

  const drag = d3Drag<SVGGElement, SimNode<T>>()
    .on("start", function (_event, d) {
      isDragging = false;
      dragDistance = 0;
      dragStartTime = Date.now();
      forceSimulation?.alphaTarget(0).alpha(0.05);
      d.fx = d.x;
      d.fy = d.y;
    })
    .on("drag", function (event, d) {
      dragDistance += Math.abs(event.dx) + Math.abs(event.dy);
      if (dragDistance > 5) {
        if (!isDragging) {
          isDragging = true;
          forceSimulation?.alphaTarget(0.3).restart();
        }
        d.fx = event.x;
        d.fy = event.y;
      }
    })
    .on("end", function (_event, d) {
      const clickDuration = Date.now() - dragStartTime;
      d.fx = undefined;
      d.fy = undefined;

      if (isDragging) {
        forceSimulation?.alphaTarget(0);
        isDragging = false;
      } else {
        forceSimulation?.alphaTarget(0).alpha(0.3).restart();

        if (clickDuration < 300) {
          justClickedBall = true;
          onBallClick?.(d.ball);
          // Read by the svg click handler, which runs right after this one
          setTimeout(() => {
            justClickedBall = false;
          }, 10);
        }
      }
      dragDistance = 0;
    });

  const handleBallRegister = (id: string, el: SVGGElement) => {
    const node = nodes.get(id);
    if (!node) return;
    ballElements.set(id, el);
    select<SVGGElement, SimNode<T>>(el).datum(node).call(drag);
  };

  const handleCrescentRegister = (id: string, el: SVGCircleElement) => {
    crescentElements.set(id, el);
  };

  // Re-renders when the next ball grows visibly, changes its age label or
  // becomes overdue. Rescheduled on every render, so new props are taken
  // into account. Positions do not depend on this: tick() writes them to
  // the DOM directly.
  let refreshTimer: ReturnType<typeof setTimeout> | undefined;

  const clearRefreshTimer = () => {
    clearTimeout(refreshTimer);
    refreshTimer = undefined;
  };

  const scheduleRefresh = (now: number) => {
    clearRefreshTimer();
    // Nothing is drawn while the page is hidden; handleVisibilityChange
    // re-renders when it is shown again
    if (document.visibilityState === "hidden") return;
    refreshTimer = setTimeout(() => {
      refreshTimer = undefined;
      // eslint-disable-next-line crank/prefer-refresh-callback
      this.refresh();
    }, refreshDelay(balls, now));
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      clearRefreshTimer();
    } else {
      // eslint-disable-next-line crank/prefer-refresh-callback
      this.refresh();
    }
  };
  document.addEventListener("visibilitychange", handleVisibilityChange);

  this.cleanup(() => {
    clearTimeout(refreshTimer);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    forceSimulation?.stop();
  });

  let prevWidth = width;
  let prevHeight = height;

  for ({
    balls,
    width,
    height,
    selectedId,
    onBallClick,
    onBackgroundClick,
    colors,
    shadow = true,
  } of this) {
    const now = Date.now();
    const changed = syncNodes(now);
    const nodeList = [...nodes.values()];

    if (!forceSimulation || width !== prevWidth || height !== prevHeight) {
      // The centering and boundary forces depend on the size, so a resize
      // creates a new simulation. Positions are kept on the nodes.
      forceSimulation?.stop();
      forceSimulation = createForceSimulation(nodeList, width, height, tick);
      prevWidth = width;
      prevHeight = height;
    } else if (changed) {
      forceSimulation.nodes(nodeList).alpha(1).restart();
    } else {
      updateCollisionRadii(forceSimulation);
    }

    scheduleRefresh(now);

    yield (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style="width: 100%; height: 100%;"
        onclick={() => {
          if (!justClickedBall) {
            onBackgroundClick?.();
          }
        }}
      >
        {shadow && (
          <defs>
            {/* Draws the same pixels as the CSS drop-shadow(0 0 5px rgba(0,
                0, 0, 0.5)) used before 1.1.1; in drop-shadow() the length is
                the standard deviation. The region extends half the ball's
                size beyond it on each side (20px at the minimum radius), more
                than the 3 standard deviations the blur reaches. */}
            <filter
              id={shadowFilterId}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="5"
                flood-color="rgb(0 0 0)"
                flood-opacity="0.5"
              />
            </filter>
          </defs>
        )}
        {balls.map((ball) => {
          const node = nodes.get(ball.id)!;
          const isSelected = ball.id === selectedId;
          return (
            <BallGroup
              key={ball.id}
              ball={ball}
              now={now}
              colors={resolveBallColors(ball, isSelected, now, colors)}
              shadowFilterId={shadow ? shadowFilterId : null}
              x={node.x ?? 0}
              y={node.y ?? 0}
              crescentAngle={node.crescent.angle}
              clipId={node.clipId}
              isSelected={isSelected}
              onRegister={handleBallRegister}
              onRegisterCrescent={handleCrescentRegister}
            />
          );
        })}
      </svg>
    );
  }
}
