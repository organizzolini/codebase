import { afterEach, describe, expect, it, vi } from "vitest";

import { isRelativePeriod, toRelativeRange } from "./date-picker.utilities";

describe("date picker utilities", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe(isRelativePeriod, () => {
    it("takes this week, month and year alone", () => {
      expect(
        ["this-week", "this-month", "this-year"].every((word) =>
          isRelativePeriod(word),
        ),
      ).toBe(true);
      expect(isRelativePeriod("this-day")).toBe(false);
      expect(isRelativePeriod("2026-12-25")).toBe(false);
    });
  });

  describe(toRelativeRange, () => {
    it.each([
      ["this-week", { from: "2026-12-27", to: "2027-01-02" }],
      ["this-month", { from: "2027-01-01", to: "2027-01-31" }],
      ["this-year", { from: "2027-01-01", to: "2027-12-31" }],
    ] as const)("reads %s around the reader's own day", (word, range) => {
      vi.stubEnv("TZ", "Pacific/Auckland");

      // Still 2026 in UTC, already Friday the 1st of January in Auckland.
      expect(
        toRelativeRange(word, new Date("2026-12-31T20:00:00Z")),
      ).toStrictEqual(range);
    });

    it("ends February on the 29th in a leap year", () => {
      expect(
        toRelativeRange("this-month", new Date(2028, 1, 10, 12)),
      ).toStrictEqual({ from: "2028-02-01", to: "2028-02-29" });
    });

    it("starts a week on its Sunday", () => {
      vi.stubEnv("TZ", "America/Los_Angeles");

      // Sunday in UTC, still Saturday in Los Angeles.
      expect(
        toRelativeRange("this-week", new Date("2027-01-03T03:00:00Z")),
      ).toStrictEqual({ from: "2026-12-27", to: "2027-01-02" });
    });
  });
});
