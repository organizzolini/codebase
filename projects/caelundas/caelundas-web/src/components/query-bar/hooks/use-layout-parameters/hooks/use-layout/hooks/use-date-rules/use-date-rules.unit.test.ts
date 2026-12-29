import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  dateRule,
  filterRule,
} from "../../../../../../../../../testing/event-filters";

import { useDateRules } from "./use-date-rules";

const SUN = filterRule("body", "IS", ["body_sun"]);
const MARCH = dateRule("2026-03-04", "2026-03-20");
const { readTimelineScale, toDatesSearch } = renderHook(() => useDateRules())
  .result.current;

describe(useDateRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDateRules());

    expect(result.current).toStrictEqual({
      readLinkDays: expect.any(Function),
      readTimelineScale: expect.any(Function),
      toDateRule: expect.any(Function),
      toDatesSearch: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useDateRules());
    const first = result.current;

    rerender();

    expect(result.current.toDatesSearch).toBe(first.toDatesSearch);
    expect(result.current.toDateRule).toBe(first.toDateRule);
  });

  describe("readTimelineScale", () => {
    it("is the smallest scale holding the link's days", () => {
      expect(readTimelineScale([dateRule("2026-03-01", "2026-03-07")])).toBe(
        "week",
      );
    });

    it("is the month for a link naming no days", () => {
      expect(readTimelineScale([SUN])).toBe("month");
    });
  });

  describe("toDatesSearch", () => {
    it("replaces the date rule", () => {
      const search = toDatesSearch(
        {
          filtering: { rules: [MARCH, SUN] },
        },
        ["2026-04-01", "2026-04-02"],
      );

      expect(search).toStrictEqual({
        filtering: { rules: [SUN, dateRule("2026-04-01", "2026-04-02")] },
      });
    });
  });
});
