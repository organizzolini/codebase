import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useFilterDateRange } from "./use-filter-date-range";

import type { FilterDateRange } from "../../../../../../filter-strip.types";

const { createDateFacet } = renderHook(() => useFilterDateRange()).result
  .current;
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

describe(useFilterDateRange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterDateRange());

    expect(result.current).toStrictEqual({
      createDateFacet: expect.any(Function),
    });
  });

  it("makes the date range one pinned facet of back, the range and forward, with no ellipsis", () => {
    const facet = createDateFacet(RANGE);

    expect(facet).toMatchObject({
      iconOnly: true,
      key: "date",
      label: "Previous",
      pinned: true,
    });
    expect(facet.ellipsis).toBeUndefined();
    expect(facet.menu).toBeUndefined();
    expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
      "2026-03-01 – 2026-03-31",
      "Next",
      "Today",
    ]);
  });

  it("hides Today while the days shown include today", () => {
    const facet = createDateFacet({
      navigation: { ...RANGE.navigation, isToday: true },
    });

    expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
      "2026-03-01 – 2026-03-31",
      "Next",
    ]);
  });

  it("jumps to today from the Today button", () => {
    const today = vi.fn<() => void>();
    const facet = createDateFacet({
      navigation: { ...RANGE.navigation, isToday: false, today },
    });

    facet.segments?.find((segment) => segment.key === "today")?.onPress?.();

    expect(today).toHaveBeenCalledExactlyOnceWith();
  });

  it("lets a long period title shrink and truncate", () => {
    const [range] = createDateFacet(RANGE).segments ?? [];

    expect(range?.className).toBe("min-w-0 truncate");
  });

  it("moves the range by one period from the arrows", () => {
    const facet = createDateFacet(RANGE);

    facet.onPress?.();
    facet.segments?.[1]?.onPress?.();

    expect(RANGE.navigation.prev).toHaveBeenCalledExactlyOnceWith();
    expect(RANGE.navigation.next).toHaveBeenCalledExactlyOnceWith();
  });

  it("opens the date picker from the range button, and nothing when it has no picker", () => {
    const [range] = createDateFacet(RANGE).segments ?? [];
    const [plain] =
      createDateFacet({ navigation: RANGE.navigation }).segments ?? [];

    expect(range?.panel).toBeTypeOf("function");
    expect(plain?.panel).toBeUndefined();
  });
});
