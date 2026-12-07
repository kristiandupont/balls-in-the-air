import { describe, expect, it } from "vitest";
import {
  formatDuration,
  formatDurationShort,
  formatRelativeTime,
  formatRelativeTimeShort,
} from "./formatTime.ts";
import { DAY, NOW } from "./testBall.ts";

const HOUR = DAY / 24;

describe("formatDuration", () => {
  it("uses the largest unit that fits", () => {
    expect(formatDuration(5 * 60 * 1000)).toBe("5 minutes");
    expect(formatDuration(HOUR)).toBe("1 hour");
    expect(formatDuration(3 * DAY)).toBe("3 days");
    expect(formatDuration(21 * DAY)).toBe("3 weeks");
    expect(formatDuration(90 * DAY)).toBe("3 months");
    expect(formatDuration(800 * DAY)).toBe("2 years");
  });

  it("treats negative durations as zero", () => {
    expect(formatDuration(-DAY)).toBe("0 minutes");
  });
});

describe("formatDurationShort", () => {
  it("uses short unit names", () => {
    expect(formatDurationShort(5 * HOUR)).toBe("5h");
    expect(formatDurationShort(3 * DAY)).toBe("3d");
    expect(formatDurationShort(21 * DAY)).toBe("3w");
    expect(formatDurationShort(90 * DAY)).toBe("3mo");
  });
});

describe("formatRelativeTime", () => {
  it("describes how long ago a time was", () => {
    expect(formatRelativeTime(NOW - 30 * 1000, NOW)).toBe("just now");
    expect(formatRelativeTime(NOW - 1.5 * DAY, NOW)).toBe("yesterday");
    expect(formatRelativeTime(NOW - 3 * DAY, NOW)).toBe("3 days ago");
  });

  it("has a short form for inside the balls", () => {
    expect(formatRelativeTimeShort(NOW - 30 * 60 * 1000, NOW)).toBe("just now");
    expect(formatRelativeTimeShort(NOW - 3 * DAY, NOW)).toBe("3d ago");
  });
});
