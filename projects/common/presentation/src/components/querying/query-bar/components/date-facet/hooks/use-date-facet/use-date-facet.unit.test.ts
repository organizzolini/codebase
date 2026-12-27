import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDateFacet } from "./use-date-facet";

import type { FilterDateRange } from "../../date-facet.types";

const { toDateFacet } = renderHook(() => useDateFacet()).result.current;

const RANGE: FilterDateRange = {
  navigation: {
    next: vi.fn<() => void>(),
    prev: vi.fn<() => void>(),
    title: "2026-03-01 – 2026-03-31",
    today: vi.fn<() => void>(),
  },
  picker: {
    onApply: vi.fn<() => void>(),
    range: { from: "2026-03-01", to: "2026-03-31" },
    timeZone: "UTC",
  },
};

describe("date range utilities", () => {
  describe(toDateFacet, () => {
    it("makes the date range one pinned facet of back, the range and forward, with no menu", () => {
      const facet = toDateFacet(RANGE);

      expect(facet).toMatchObject({
        iconOnly: true,
        key: "date",
        label: "Previous",
        pinned: true,
      });
      expect(facet.menu).toBeUndefined();
      expect(facet.segments.map((segment) => segment.label)).toStrictEqual([
        "2026-03-01 – 2026-03-31",
        "Next",
        "Today",
      ]);
    });

    it("hides Today while the days shown include today", () => {
      const facet = toDateFacet({
        navigation: { ...RANGE.navigation, isToday: true },
      });

      expect(facet.segments.map((segment) => segment.label)).toStrictEqual([
        "2026-03-01 – 2026-03-31",
        "Next",
      ]);
    });

    it("jumps to today from the Today button", () => {
      const today = vi.fn<() => void>();
      const facet = toDateFacet({
        navigation: { ...RANGE.navigation, isToday: false, today },
      });

      facet.segments.find((segment) => segment.key === "today")?.onPress?.();

      expect(today).toHaveBeenCalledExactlyOnceWith();
    });

    it("moves the range by one period from the arrows", () => {
      const facet = toDateFacet(RANGE);

      facet.onPress?.();
      facet.segments[1]?.onPress?.();

      expect(RANGE.navigation.prev).toHaveBeenCalledExactlyOnceWith();
      expect(RANGE.navigation.next).toHaveBeenCalledExactlyOnceWith();
    });

    it("opens the date picker from the range button, and nothing when it has no picker", () => {
      const [range] = toDateFacet(RANGE).segments;
      const [plain] = toDateFacet({ navigation: RANGE.navigation }).segments;

      expect(range.panel).toBeTypeOf("function");
      expect(plain.panel).toBeUndefined();

      const close = vi.fn<() => void>();

      expect(range.panel?.(close)).toMatchObject({
        props: { onClose: close, picker: RANGE.picker },
      });
    });
  });
});
