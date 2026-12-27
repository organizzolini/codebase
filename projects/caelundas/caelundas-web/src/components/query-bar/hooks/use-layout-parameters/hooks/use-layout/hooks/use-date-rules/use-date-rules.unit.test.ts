import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  dateRule,
  filterRule,
} from "../../../../../../../../../testing/event-filters";

import { useDateRules } from "./use-date-rules";

const SUN = filterRule("body", "IS", ["body_sun"]);
const MARCH = dateRule("2026-03-04", "2026-03-20");
const { toDatesSearch, toFirstPage } = renderHook(() => useDateRules()).result
  .current;

describe(useDateRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDateRules());

    expect(result.current).toStrictEqual({
      readLinkDays: expect.any(Function),
      toDateRule: expect.any(Function),
      toDatesSearch: expect.any(Function),
      toFirstPage: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useDateRules());
    const first = result.current;

    rerender();

    expect(result.current.toDatesSearch).toBe(first.toDatesSearch);
    expect(result.current.toFirstPage).toBe(first.toFirstPage);
    expect(result.current.toDateRule).toBe(first.toDateRule);
  });

  describe("toDatesSearch", () => {
    it("replaces the date rule, from the first page", () => {
      const search = toDatesSearch(
        {
          filtering: { rules: [MARCH, SUN] },
          pagination: { page: 3, size: 100 },
        },
        ["2026-04-01", "2026-04-02"],
      );

      expect(search).toStrictEqual({
        filtering: { rules: [SUN, dateRule("2026-04-01", "2026-04-02")] },
        pagination: undefined,
      });
    });
  });

  describe("toFirstPage", () => {
    it("keeps the size held, and writes none for the default one", () => {
      expect(toFirstPage({ page: 3, size: 250 })).toStrictEqual({
        page: 1,
        size: 250,
      });
      expect(toFirstPage({ page: 3, size: 100 })).toBeUndefined();
    });
  });
});
