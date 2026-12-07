import type { SimulationNodeDatum } from "d3-force";
import type { Ball } from "../model/index.ts";

// One node in the force simulation. d3 writes x, y, vx, vy, fx and fy on
// these objects, so the Ball objects passed in by the host are never mutated.
export interface SimNode<T extends Ball = Ball> extends SimulationNodeDatum {
  id: string;
  // Latest ball data, replaced on every render
  ball: T;
  // Radius at the last render, used by the collision and boundary forces
  radius: number;
  // Id of the ball's clipPath element, unique within the document
  clipId: string;
  crescent: { angle: number; prevX: number; prevY: number };
}
