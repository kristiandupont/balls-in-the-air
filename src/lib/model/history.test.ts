import { describe, expect, it } from "vitest";
import { bumpIntervals, bumpStats } from "./history.ts";
import { DAY, NOW } from "./testBall.ts";

describe("bumpIntervals", () => {
  it("returns the time between consecutive bumps, oldest first", () => {
    expect(bumpIntervals([NOW + 10 * DAY, NOW, NOW + 3 * DAY])).toEqual([
      3 * DAY,
      7 * DAY,
    ]);
  });

  it("returns no intervals for fewer than two bumps", () => {
    expect(bumpIntervals([])).toEqual([]);
    expect(bumpIntervals([NOW])).toEqual([]);
  });
});

describe("bumpStats", () => {
  it("summarises the intervals between bumps", () => {
    const stats = bumpStats([
      { at: NOW, frequencyDays: 7 },
      { at: NOW + 6 * DAY, frequencyDays: 7 }, // on time
      { at: NOW + 16 * DAY, frequencyDays: 7 }, // 10 days: late
      { at: NOW + 23 * DAY, frequencyDays: 7 }, // exactly due: on time
    ]);
    expect(stats).toEqual({
      count: 4,
      averageInterval: (23 * DAY) / 3,
      longestInterval: 10 * DAY,
      onTime: 2,
      late: 1,
    });
  });

  it("judges each interval by the frequency stored with the bump that started it", () => {
    const stats = bumpStats([
      { at: NOW, frequencyDays: 30 },
      // 20 days after a bump made while the frequency was 30 days: on time,
      // even though this bump changed the frequency to 7 days
      { at: NOW + 20 * DAY, frequencyDays: 7 },
      { at: NOW + 30 * DAY, frequencyDays: 7 }, // 10 days against 7: late
    ]);
    expect(stats.onTime).toBe(1);
    expect(stats.late).toBe(1);
  });

  it("accepts bumps in any order", () => {
    const bumps = [
      { at: NOW + 6 * DAY, frequencyDays: 7 },
      { at: NOW, frequencyDays: 7 },
    ];
    expect(bumpStats(bumps)).toEqual(bumpStats([...bumps].reverse()));
    expect(bumpStats(bumps).onTime).toBe(1);
  });

  it("has no interval statistics with fewer than two bumps", () => {
    expect(bumpStats([])).toEqual({
      count: 0,
      averageInterval: null,
      longestInterval: null,
      onTime: 0,
      late: 0,
    });
    expect(bumpStats([{ at: NOW, frequencyDays: 7 }]).count).toBe(1);
  });
});
