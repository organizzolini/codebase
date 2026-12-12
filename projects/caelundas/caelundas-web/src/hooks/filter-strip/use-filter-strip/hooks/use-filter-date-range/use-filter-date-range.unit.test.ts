import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../testing/event-filters";
import { useFilterCascader } from "../../../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader";
import { useEventFilterFields } from "../../../use-event-filter-fields/use-event-filter-fields";
import { useFilterValue } from "../use-filter-value/use-filter-value";

import { useFilterDateRange } from "./use-filter-date-range";

import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { FilterDateRange } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.types";

const { createDateFacet, createWeekdayMenu } = renderHook(() =>
  useFilterDateRange(),
).result.current;
const CASCADER = renderHook(() => useFilterCascader()).result.current;
const { createValueMenu } = renderHook(() =>
  useFilterValue({ cascader: CASCADER }),
).result.current;
const FIELDS = renderHook(() =>
  useEventFilterFields().createEventFilterFields([]),
).result.current;
const DATE = fieldRule("date", "between", ["2026-03-01", "2026-03-31"], {
  id: "date",
});
const HOUR = fieldRule("hour", "eq", 5, { id: "hour" });
const WEEKDAY = fieldRule("weekday", "is_any_of", ["1"], {
  id: "weekday-picked",
});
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

/**
 * The weekday menu over a tree, and where its picks go.
 */
function menuOf(query: EventFilterQuery): {
  menu: NonNullable<ReturnType<typeof createWeekdayMenu>>;
  onChange: ReturnType<typeof vi.fn<(query: EventFilterQuery) => void>>;
} {
  const onChange = vi.fn<(query: EventFilterQuery) => void>();
  const menu = createWeekdayMenu({
    createValueMenu,
    fields: FIELDS,
    onChange,
    query,
  });

  if (menu === undefined) {
    throw new Error("No weekday menu");
  }

  return { menu, onChange };
}

describe(useFilterDateRange, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterDateRange());

    expect(result.current).toStrictEqual({
      createDateFacet: expect.any(Function),
      createWeekdayMenu: expect.any(Function),
    });
  });

  it("makes the date range one pinned facet of back, the range and forward, with no ellipsis", () => {
    const facet = createDateFacet(RANGE, undefined);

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
    const facet = createDateFacet(
      { navigation: { ...RANGE.navigation, isToday: true } },
      undefined,
    );

    expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
      "2026-03-01 – 2026-03-31",
      "Next",
    ]);
  });

  it("jumps to today from the Today button", () => {
    const today = vi.fn<() => void>();
    const facet = createDateFacet(
      { navigation: { ...RANGE.navigation, isToday: false, today } },
      undefined,
    );

    facet.segments?.find((segment) => segment.key === "today")?.onPress?.();

    expect(today).toHaveBeenCalledExactlyOnceWith();
  });

  it("lets a long period title shrink and truncate", () => {
    const [range] = createDateFacet(RANGE, undefined).segments ?? [];

    expect(range?.className).toBe("min-w-0 truncate");
  });

  it("moves the range by one period from the arrows", () => {
    const facet = createDateFacet(RANGE, undefined);

    facet.onPress?.();
    facet.segments?.[1]?.onPress?.();

    expect(RANGE.navigation.prev).toHaveBeenCalledExactlyOnceWith();
    expect(RANGE.navigation.next).toHaveBeenCalledExactlyOnceWith();
  });

  it("opens the date picker from the range button, and nothing when it has no picker", () => {
    const [range] = createDateFacet(RANGE, undefined).segments ?? [];
    const [plain] =
      createDateFacet({ navigation: RANGE.navigation }, undefined).segments ??
      [];

    expect(range?.panel).toBeTypeOf("function");
    expect(plain?.panel).toBeUndefined();
  });

  it("has no weekday menu when the data has no weekday field", () => {
    expect(
      createWeekdayMenu({
        createValueMenu,
        fields: [],
        onChange: vi.fn<() => void>(),
        query: filterGroup("and"),
      }),
    ).toBeUndefined();
  });

  it("offers the weekdays with the rule's ticked", () => {
    const { menu } = menuOf(filterGroup("and", DATE, WEEKDAY));

    expect(menu.items).toHaveLength(7);
    expect(menu.value).toStrictEqual(["weekday|1"]);
  });

  it("writes a weekday rule on a pick when the filter has none, leaving the others", () => {
    const { menu, onChange } = menuOf(filterGroup("and", DATE, HOUR));

    menu.onValueChange(["weekday|2"]);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      filterGroup(
        "and",
        DATE,
        HOUR,
        fieldRule("weekday", "is_any_of", ["2"], { id: "weekday-picked" }),
      ),
    );
  });

  it("writes nothing for an empty pick when the filter has no weekday rule", () => {
    const { menu, onChange } = menuOf(filterGroup("and", DATE));

    menu.onValueChange([]);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("changes the picked days of the rule it has, keeping its operator", () => {
    const rule = fieldRule("weekday", "is_none_of", ["1"], { id: "weekday-x" });
    const { menu, onChange } = menuOf(filterGroup("and", DATE, rule));

    menu.onValueChange(["weekday|1", "weekday|3"]);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(
      filterGroup(
        "and",
        DATE,
        fieldRule("weekday", "is_none_of", ["1", "3"], { id: "weekday-x" }),
      ),
    );
  });

  it("drops the weekday rule when no day is left ticked, the date rule staying", () => {
    const { menu, onChange } = menuOf(filterGroup("and", DATE, WEEKDAY));

    menu.onValueChange([]);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(filterGroup("and", DATE));
  });
});
