import { MILLISECONDS_PER_DAY } from "./ball.ts";

// One entry in a ball's bump log. frequencyDays is the ball's frequency when
// it was bumped, so later changes to the frequency do not change whether
// earlier bumps were on time.
export interface BumpRecord {
  at: number; // timestamp
  frequencyDays: number;
}

export interface BumpStats {
  count: number;
  // Time between consecutive bumps (ms); null with fewer than two bumps
  averageInterval: number | null;
  longestInterval: number | null;
  // Intervals that ended before or when the ball was due, and after it
  onTime: number;
  late: number;
}

// Time between consecutive bumps (ms), oldest first. The input does not have
// to be sorted.
export function bumpIntervals(timestamps: readonly number[]): number[] {
  const sorted = [...timestamps].sort((a, b) => a - b);
  return sorted.slice(1).map((at, i) => at - sorted[i]);
}

// Statistics over the completed intervals of a bump log. The time since the
// latest bump is not included, since that interval has not ended; use
// isOverdue on the ball for that.
//
// Each interval is judged against the frequency stored with the bump that
// started it.
export function bumpStats(bumps: readonly BumpRecord[]): BumpStats {
  const sorted = [...bumps].sort((a, b) => a.at - b.at);
  const intervals = bumpIntervals(sorted.map((bump) => bump.at));

  let onTime = 0;
  let late = 0;
  intervals.forEach((interval, i) => {
    if (interval <= sorted[i].frequencyDays * MILLISECONDS_PER_DAY) {
      onTime++;
    } else {
      late++;
    }
  });

  return {
    count: sorted.length,
    averageInterval:
      intervals.length > 0
        ? intervals.reduce((sum, interval) => sum + interval, 0) /
          intervals.length
        : null,
    longestInterval: intervals.length > 0 ? Math.max(...intervals) : null,
    onTime,
    late,
  };
}
