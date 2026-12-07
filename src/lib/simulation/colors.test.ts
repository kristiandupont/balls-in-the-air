import { describe, expect, it, vi } from "vitest";
import { DAY, NOW, testBall } from "../model/testBall.ts";
import {
  type BallColorFunction,
  defaultBallColors,
  resolveBallColors,
} from "./colors.ts";

describe("defaultBallColors", () => {
  it("draws a white ball in its hue", () => {
    const ball = { ...testBall(1, 7), hue: 120 };
    expect(defaultBallColors(ball, { selected: false, overdue: false })).toEqual({
      stroke: "hsl(120, 75%, 30%)",
      text: "hsl(120, 75%, 35%)",
      surface: "white",
    });
  });

  it("uses a lighter outline and text when selected", () => {
    const ball = { ...testBall(1, 7), hue: 120 };
    expect(defaultBallColors(ball, { selected: true, overdue: false })).toEqual({
      stroke: "hsl(120, 75%, 45%)",
      text: "hsl(120, 75%, 45%)",
      surface: "white",
    });
  });

  it("fills an overdue ball with a tint of its hue", () => {
    const ball = { ...testBall(1, 7), hue: 120 };
    expect(
      defaultBallColors(ball, { selected: false, overdue: true }).surface,
    ).toBe("hsl(120, 85%, 94%)");
  });

  it("uses the default hue for balls without one", () => {
    expect(
      defaultBallColors(testBall(1, 7), { selected: false, overdue: false })
        .stroke,
    ).toBe("hsl(210, 75%, 30%)");
  });
});

describe("resolveBallColors", () => {
  it("passes the selection and whether the ball is overdue at `now`", () => {
    const colors = vi.fn<BallColorFunction>(() => ({ surface: "a", stroke: "b", text: "c" }));
    const ball = testBall(7, 7); // due exactly at NOW

    resolveBallColors(ball, true, NOW - 1, colors);
    resolveBallColors(ball, false, NOW, colors);

    expect(colors.mock.calls).toEqual([
      [ball, { selected: true, overdue: false }],
      [ball, { selected: false, overdue: true }],
    ]);
  });

  it("returns the values from the colour function unchanged", () => {
    const custom = { surface: "var(--bg)", stroke: "currentColor", text: "var(--fg)" };
    expect(resolveBallColors(testBall(0, 7), false, NOW + DAY, () => custom)).toBe(
      custom,
    );
  });

  it("uses defaultBallColors when given no function", () => {
    const ball = testBall(10, 7);
    expect(resolveBallColors(ball, false, NOW)).toEqual(
      defaultBallColors(ball, { selected: false, overdue: true }),
    );
  });
});
