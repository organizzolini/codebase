import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDateRules } from "./use-date-rules";

import type { QueryFilterRule } from "../../../query-bar/query-bar.types";

const RULE: QueryFilterRule = {
  field: "body",
  operator: "IS",
  values: ["body_sun"],
};
const dateRule = (...values: readonly string[]): QueryFilterRule => ({
  field: "date",
  operator: "BETWEEN",
  values,
});
const MARCH = dateRule("2026-03-04", "2026-03-20");
const { readLinkDays, toDatedRules, toDatesSearch } = renderHook(() =>
  useDateRules(),
).result.current;

describe(useDateRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDateRules());

    expect(result.current).toStrictEqual({
      readLinkDays: expect.any(Function),
      toDatedRules: expect.any(Function),
      toDatesSearch: expect.any(Function),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useDateRules());
    const first = result.current;

    rerender();

    expect(result.current.toDatesSearch).toBe(first.toDatesSearch);
    expect(result.current.toDatedRules).toBe(first.toDatedRules);
  });

  describe("toDatesSearch", () => {
    it("replaces the date rule", () => {
      const search = toDatesSearch(
        {
          filtering: { rules: [MARCH, RULE] },
        },
        ["2026-04-01", "2026-04-02"],
      );

      expect(search).toStrictEqual({
        filtering: { rules: [RULE, dateRule("2026-04-01", "2026-04-02")] },
      });
    });
  });

  describe("toDatedRules", () => {
    it("puts the days last, and none for no days", () => {
      expect(toDatedRules([MARCH, RULE], ["this-month"])).toStrictEqual([
        RULE,
        dateRule("this-month"),
      ]);
      expect(toDatedRules([MARCH, RULE], undefined)).toStrictEqual([RULE]);
    });
  });

  describe("readLinkDays", () => {
    it("reads the days as written, a word unresolved, or nothing", () => {
      expect(readLinkDays([RULE, MARCH])).toStrictEqual([
        "2026-03-04",
        "2026-03-20",
      ]);
      expect(readLinkDays([dateRule("this-month")])).toStrictEqual([
        "this-month",
      ]);
      expect(readLinkDays([RULE, dateRule("2026-03-04")])).toBeUndefined();
      expect(readLinkDays(undefined)).toBeUndefined();
    });
  });
});
