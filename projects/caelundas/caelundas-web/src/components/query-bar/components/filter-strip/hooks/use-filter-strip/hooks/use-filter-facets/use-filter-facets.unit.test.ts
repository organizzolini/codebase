import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import {
  fieldRule,
  filterGroup,
} from "../../../../../../../../../testing/event-filters";
import { useEventFilterFields } from "../use-event-filter-fields/use-event-filter-fields";
import { useFilterCascader } from "../use-filter-cascader/use-filter-cascader";
import { useFilterValue } from "../use-filter-value/use-filter-value";

import { useFilterFacets } from "./use-filter-facets";

import type { StripFold } from "../../../../../query-strip/query-strip.types";
import type { FilterDateRange } from "../../../../filter-strip.types";
import type { EventFilterQuery } from "../../../use-filter-query/event-filters.types";

const CASCADER = renderHook(() => useFilterCascader()).result.current;
const FIELDS = renderHook(() =>
  useEventFilterFields().createEventFilterFields([
    facet({
      id: "tag-sign",
      name: "Sign",
      values: [
        facetValue({
          count: 3,
          depth: 1,
          id: "tag-aries",
          name: "Aries",
          names: ["Aries"],
          path: "aries",
        }),
      ],
    }),
  ]),
).result.current;
const FOLD: StripFold = {
  isFolded: false,
  onFold: vi.fn<() => void>(),
  onUnfold: vi.fn<() => void>(),
};

function createFacets(
  query: EventFilterQuery,
  onChange: (next: EventFilterQuery) => void = vi.fn<() => void>(),
  date?: FilterDateRange,
): ReturnType<ReturnType<typeof useFilterFacets>["createFilterFacets"]> {
  const { createFilterFacets } = renderHook(() => useFilterFacets()).result
    .current;

  const { createValueSegment } = renderHook(() =>
    useFilterValue({ cascader: CASCADER }),
  ).result.current;

  return createFilterFacets(query, {
    createValueSegment,
    date,
    fields: FIELDS,
    fold: FOLD,
    onChange,
  });
}

describe(useFilterFacets, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFilterFacets());

    expect(result.current).toStrictEqual({
      createFilterFacets: expect.any(Function),
      listFacetNames: expect.any(Function),
    });
  });

  it("draws one facet for each rule, with an operation and a value after its field", () => {
    const facets = createFacets(
      filterGroup(
        "and",
        fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], { id: "sign" }),
      ),
    );

    expect(facets.map((item) => item.key)).toStrictEqual(["sign"]);
    expect(facets[0]?.label).toBe("Sign");
    expect(facets[0]?.segments?.map((segment) => segment.key)).toStrictEqual([
      "operation",
      "value",
    ]);
    expect(facets[0]?.ellipsis?.onFold).toBe(FOLD.onFold);
  });

  it("searches operators, not operations, in the menu of a rule's operation", () => {
    const [item] = createFacets(
      filterGroup(
        "and",
        fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], { id: "sign" }),
      ),
    );
    const operation = item?.segments?.find(
      (segment) => segment.key === "operation",
    );

    expect(operation?.menu?.placeholder).toBe("Search operators...");
  });

  it("moves a rule left or right past its neighbor, and neither past the ends", () => {
    const onChange = vi.fn<(next: EventFilterQuery) => void>();
    const first = fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], {
      id: "first",
    });
    const second = fieldRule("tag:tag-sign", "is_any_of", [], { id: "second" });
    const [one, two] = createFacets(
      filterGroup("and", first, second),
      onChange,
    );

    expect(one?.ellipsis?.onMoveLeft).toBeUndefined();
    expect(two?.ellipsis?.onMoveRight).toBeUndefined();

    one?.ellipsis?.onMoveRight?.();

    expect(onChange.mock.lastCall?.[0].rules).toStrictEqual([second, first]);

    two?.ellipsis?.onMoveLeft?.();

    expect(onChange.mock.lastCall?.[0].rules).toStrictEqual([second, first]);
  });

  it("keeps an unknown field's rule drawn and removable", () => {
    const onChange = vi.fn<() => void>();
    const query = filterGroup(
      "and",
      fieldRule("nothing", "eq", 1, { id: "unknown" }),
    );
    const [item] = createFacets(query, onChange);

    expect(item?.label).toBe("nothing");
    expect(item?.menu).toBeUndefined();

    item?.ellipsis?.onRemove?.();

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("draws the date range first, pinned and with no ellipsis, and the rules after it", () => {
    const facets = createFacets(
      filterGroup(
        "and",
        fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], { id: "sign" }),
      ),
      vi.fn<() => void>(),
      {
        navigation: {
          next: () => {},
          prev: () => {},
          title: "March 2026",
          today: () => {},
        },
      },
    );

    expect(facets.map((item) => item.key)).toStrictEqual(["date", "sign"]);
    expect(facets[0]?.pinned).toBe(true);
    expect(facets[0]?.ellipsis).toBeUndefined();
  });

  it("leaves the date rule to the date range facet", () => {
    const facets = createFacets(
      filterGroup(
        "and",
        fieldRule("date", "between", ["2026-03-01", "2026-03-31"], {
          id: "date",
        }),
      ),
    );

    expect(facets).toStrictEqual([]);
  });

  it("draws a weekday rule as a standalone facet with its own field menu", () => {
    const onChange = vi.fn<(next: EventFilterQuery) => void>();
    const [item] = createFacets(
      filterGroup("and", fieldRule("weekday", "is_any_of", ["1"])),
      onChange,
    );

    expect(item?.label).toBe("Weekday");
    expect(item?.menu).toBeDefined();
    expect(item?.ellipsis?.onRemove).toBeDefined();

    item?.menu?.onValueChange(["weekday", "hour"]);
    item?.menu?.onValueChange(["weekday", "missing-field"]);
    item?.segments?.[1]?.menu?.onValueChange(["1", "2"]);
    item?.ellipsis?.onRemove?.();

    expect(onChange).toHaveBeenCalledTimes(3);
    expect(item?.menu?.selectable?.({ label: "Hour", value: "hour" })).toBe(
      true,
    );
    expect(item?.menu?.selectable?.({ label: "Tag", value: "tags" })).toBe(
      false,
    );

    // Operator with no value segment and fallback unknown operator label
    const { createFilterFacets } = renderHook(() => useFilterFacets()).result
      .current;
    const [emptyValueFacet] = createFilterFacets(
      filterGroup("and", fieldRule("tag:tag-sign", "custom_op", undefined)),
      {
        createValueSegment: () => undefined,
        date: undefined,
        fields: FIELDS,
        fold: FOLD,
        onChange,
      },
    );

    expect(emptyValueFacet?.segments).toHaveLength(1);
    expect(emptyValueFacet?.segments?.[0]?.label).toBe("custom_op");
  });

  it("switches an operation and keeps the rule", () => {
    const onChange = vi.fn<() => void>();
    const [item] = createFacets(
      filterGroup(
        "and",
        fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], { id: "sign" }),
      ),
      onChange,
    );

    item?.segments?.[0]?.menu?.onValueChange(["is_any_of", "is_none_of"]);

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("lists the facets that fold, the pinned date range left out", () => {
    const { listFacetNames } = renderHook(() => useFilterFacets()).result
      .current;

    expect(
      listFacetNames([
        { key: "a", label: "Sign" },
        { key: "b", label: "Date", pinned: true },
      ]),
    ).toStrictEqual(["Sign"]);
  });
});
