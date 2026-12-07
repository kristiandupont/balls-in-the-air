import { describe, expect, it } from "vitest";
import { formatFrequency, frequencyToDays, splitFrequency } from "./frequency.ts";

describe("frequency", () => {
  it("picks the largest unit that divides the day count evenly", () => {
    expect(splitFrequency(14)).toEqual({ amount: 2, unit: "weeks" });
    expect(splitFrequency(30)).toEqual({ amount: 1, unit: "months" });
    expect(splitFrequency(730)).toEqual({ amount: 2, unit: "years" });
    expect(splitFrequency(10)).toEqual({ amount: 10, unit: "days" });
  });

  it("converts back to days", () => {
    expect(frequencyToDays(3, "weeks")).toBe(21);
  });

  it("formats with singular and plural units", () => {
    expect(formatFrequency(7)).toBe("Every week");
    expect(formatFrequency(14)).toBe("Every 2 weeks");
    expect(formatFrequency(1)).toBe("Every day");
  });
});
