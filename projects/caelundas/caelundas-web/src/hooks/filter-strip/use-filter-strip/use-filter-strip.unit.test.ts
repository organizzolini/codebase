import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFilterStrip } from "./use-filter-strip";

import type {
  EventFilterQuery,
  EventFilterRule,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

const DATE: EventFilterRule = {
  id: "date",
  operator: "between",
  path: ["date"],
  type: "rule",
  value: undefined,
};
const WEEKDAY: EventFilterRule = { ...DATE, id: "weekday", path: ["weekday"] };
const FIELDS = [{ id: "weekday", label: "Weekday" }];

const { createDateOpener, deriveFilterStrip, isRequiredFilterRule } =
  renderHook(() => useFilterStrip()).result.current;

function queryOf(...rules: EventFilterRule[]): EventFilterQuery {
  return { combinator: "and", id: "root", rules, type: "group" };
}

describe(useFilterStrip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterStrip());

    expect(result.current).toStrictEqual({
      createDateOpener: expect.any(Function),
      deriveFilterStrip: expect.any(Function),
      isRequiredFilterRule: expect.any(Function),
      renderFiltersButton: expect.any(Function),
    });
  });

  describe("isRequiredFilterRule", () => {
    it("is true for the date range alone", () => {
      expect(isRequiredFilterRule(DATE)).toBe(true);
      expect(isRequiredFilterRule(WEEKDAY)).toBe(false);
    });
  });

  describe("createDateOpener", () => {
    it("closes the list, then opens the picker", () => {
      const calls: string[] = [];
      const opener = createDateOpener(
        () => calls.push("open"),
        () => calls.push("close"),
      );

      opener?.();

      expect(calls).toStrictEqual(["close", "open"]);
    });

    it("is none without a picker", () => {
      expect(createDateOpener(null, vi.fn<() => void>())).toBeUndefined();
    });
  });

  describe("deriveFilterStrip", () => {
    const base = { fields: FIELDS, fold: undefined, isTablet: true };

    it("names the field of each rule a fold hides, and leaves out the date range", () => {
      const fold = {
        isFolded: true,
        onFold: vi.fn<() => void>(),
        onUnfold: vi.fn<() => void>(),
      };
      const derived = deriveFilterStrip(
        queryOf(DATE, WEEKDAY, { ...WEEKDAY, id: "none", path: [] }),
        { ...base, fold },
      );

      expect(derived.names).toStrictEqual(["Weekday", ""]);
      expect(derived.folded).toBe(fold);
      expect(derived.hasChipsAfter).toBe(true);
    });

    it("falls back to the field's id when no field is known", () => {
      expect(
        deriveFilterStrip(queryOf({ ...WEEKDAY, path: ["hour"] }), base).names,
      ).toStrictEqual(["hour"]);
    });

    it("draws nothing below a tablet", () => {
      expect(
        deriveFilterStrip(queryOf(DATE, WEEKDAY), { ...base, isTablet: false }),
      ).toMatchObject({ hasChipsAfter: false, names: [] });
    });
  });
});
