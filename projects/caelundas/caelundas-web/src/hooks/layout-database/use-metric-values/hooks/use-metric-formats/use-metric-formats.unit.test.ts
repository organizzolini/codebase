import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMetricFormats } from "./use-metric-formats";

const { findMetricValue, formatChangePercent, formatInstant, toChangePercent } =
  renderHook(() => useMetricFormats()).result.current;

describe(useMetricFormats, () => {
  describe(findMetricValue, () => {
    it("finds a metric's value by slug, or nothing", () => {
      const values = [
        { metric: "events", value: 1 },
        { metric: "duration", value: 2 },
      ] as never;

      expect(findMetricValue(values, "duration")).toStrictEqual({
        metric: "duration",
        value: 2,
      });
      expect(findMetricValue(values, "missing")).toBeUndefined();
    });
  });

  describe(formatChangePercent, () => {
    it("writes a signed percent, or nothing for none or zero", () => {
      expect(formatChangePercent(12.5)).toBe("+12.5%");
      expect(formatChangePercent(-3)).toBe("-3%");
      expect(formatChangePercent(0)).toBe("");
      expect(formatChangePercent(null)).toBe("");
    });
  });

  describe(formatInstant, () => {
    it("writes an instant in the zone", () => {
      expect(formatInstant(Date.UTC(2020, 0, 2, 3, 4), "UTC")).toBe(
        "Jan 2, 2020, 3:04 AM",
      );
      expect(formatInstant(Date.UTC(2020, 0, 2, 3, 4), "UTC")).toBe(
        "Jan 2, 2020, 3:04 AM",
      );
    });
  });

  describe(toChangePercent, () => {
    it("rounds to one decimal and gives none from a zero previous", () => {
      expect(toChangePercent(1, 3)).toBe(33.3);
      expect(toChangePercent(1, 0)).toBeNull();
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useMetricFormats());

    expect(result.current).toStrictEqual({
      findMetricValue: expect.any(Function),
      formatChangePercent: expect.any(Function),
      formatInstant: expect.any(Function),
      toChangePercent: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useMetricFormats());
    const first = result.current;

    rerender();

    expect(result.current.formatInstant).toBe(first.formatInstant);
  });
});
