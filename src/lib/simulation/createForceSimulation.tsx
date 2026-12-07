import {
  type ForceCollide,
  type Simulation,
  forceCollide,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
} from "d3-force";
import { SIMULATION_CONFIG } from "./config.ts";
import type { SimNode } from "./SimNode.ts";

const collisionRadius = (node: SimNode) =>
  node.radius + SIMULATION_CONFIG.COLLISION_PADDING;

// Keeps every node inside the width x height area
function boundaryForce(width: number, height: number) {
  let nodes: SimNode[] = [];
  const force = () => {
    const padding = SIMULATION_CONFIG.BOUNDARY_PADDING;
    for (const node of nodes) {
      const r = node.radius;
      if (node.x! < r + padding) {
        node.x = r + padding;
        node.vx = Math.abs(node.vx || 0) * 0.5;
      }
      if (node.x! > width - r - padding) {
        node.x = width - r - padding;
        node.vx = -Math.abs(node.vx || 0) * 0.5;
      }
      if (node.y! < r + padding) {
        node.y = r + padding;
        node.vy = Math.abs(node.vy || 0) * 0.5;
      }
      if (node.y! > height - r - padding) {
        node.y = height - r - padding;
        node.vy = -Math.abs(node.vy || 0) * 0.5;
      }
    }
  };
  force.initialize = (initialNodes: SimNode[]) => {
    nodes = initialNodes;
  };
  return force;
}

export function createForceSimulation(
  nodes: SimNode[],
  width: number,
  height: number,
  tickFn: () => void,
): Simulation<SimNode, undefined> {
  return forceSimulation(nodes)
    .force("collision", forceCollide<SimNode>().radius(collisionRadius))
    .force(
      "x",
      forceX(width / 2).strength(SIMULATION_CONFIG.CENTER_STRENGTH),
    )
    .force(
      "y",
      forceY(height / 2).strength(SIMULATION_CONFIG.CENTER_STRENGTH),
    )
    .force(
      "charge",
      forceManyBody<SimNode>().strength(SIMULATION_CONFIG.CHARGE_STRENGTH),
    )
    .force("boundary", boundaryForce(width, height))
    .alpha(1)
    .alphaDecay(SIMULATION_CONFIG.ALPHA_DECAY)
    .velocityDecay(SIMULATION_CONFIG.VELOCITY_DECAY)
    .on("tick", tickFn);
}

// forceCollide reads radii only when it is initialized, so it has to be told
// when balls have grown
export function updateCollisionRadii(
  simulation: Simulation<SimNode, undefined>,
): void {
  simulation
    .force<ForceCollide<SimNode>>("collision")
    ?.radius(collisionRadius);
}
