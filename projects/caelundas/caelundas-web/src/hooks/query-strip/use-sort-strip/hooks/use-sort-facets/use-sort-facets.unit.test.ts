import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../../../testing/metrics/metric-catalog";
import { createEventGroupFields } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { useQueryStripFacet } from "../../../use-query-strip-facet/use-query-strip-facet";
import { useSortLevels } from "../use-sort-levels/use-sort-levels";

import { useSortFacets } from "./use-sort-facets";

import type { EventSortLevelInput } from "../../../../../graphql/generated/operations";
import type {
  UseSortFacetsProperties,
  UseSortFacetsResult,
} from "./use-sort-facets.types";
import type { Mock } from "vitest";

const NAME_ASC: EventSortLevelInput = { sortDirection: "ASC", sortKey: "NAME" };
const COUNT_DESC: EventSortLevelInput = {
  sortDirection: "DESC",
  sortKey: "COUNT",
};
const LEVELS = renderHook(() => useSortLevels()).result.current;
const { createSortItems } = LEVELS;
const ITEMS = createSortItems([]);
const MENUS = renderHook(() => useQueryStripFacet()).result.current;

function render(
  sorts: readonly EventSortLevelInput[],
  overrides: Partial<UseSortFacetsProperties> = {},
): {
  onChange: Mock<(sorts: EventSortLevelInput[]) => void>;
  result: { current: UseSortFacetsResult };
} {
  const onChange = vi.fn<(next: EventSortLevelInput[]) => void>();
  const { result } = renderHook(() =>
    useSortFacets({
      bySlug: CATALOG.bySlug,
      fields: createEventGroupFields([]),
      isDefault: false,
      items: ITEMS,
      levels: LEVELS,
      menus: MENUS,
      onChange,
      sorts,
      ...overrides,
    }),
  );

  return { onChange, result };
}

describe(useSortFacets, () => {
  it("returns a facet for each sort and the opener's tree", () => {
    const { result } = render([NAME_ASC, COUNT_DESC]);

    expect(result.current.facets.map((facet) => facet.label)).toStrictEqual([
      "Name",
      "Count",
    ]);
    expect(result.current.facets.map((facet) => facet.direction)).toStrictEqual(
      ["ASC", "DESC"],
    );
    expect(result.current.menu.value).toStrictEqual(["NAME", "COUNT"]);
    expect(result.current.menu.verb).toBe("Sort");
  });

  it("names each facet, for a folded strip to count", () => {
    const { result } = render([NAME_ASC, COUNT_DESC]);

    expect(result.current.names).toStrictEqual(["Name", "Count"]);
  });

  it("names the default sort Tag order and cannot remove it", () => {
    const { result } = render([{ sortDirection: "ASC", sortKey: "ORDER" }], {
      isDefault: true,
    });
    const [only] = result.current.facets;

    expect(only?.label).toBe("Tag order");
    expect(only?.ellipsis?.onRemove).toBeUndefined();
    expect(only?.ellipsis?.onReverse).toBeDefined();
  });

  it("reads a sort with no direction as ascending", () => {
    const { result } = render([{ sortKey: "NAME" }]);

    expect(result.current.facets[0]?.direction).toBe("ASC");
    expect(result.current.facets[0]?.ellipsis?.reverseTo).toBe("DESC");
  });

  it("offers the direction Reverse turns to", () => {
    const { result } = render([NAME_ASC, COUNT_DESC]);

    expect(
      result.current.facets.map((facet) => facet.ellipsis?.reverseTo),
    ).toStrictEqual(["DESC", "ASC"]);
  });

  it("passes the strip's fold on, and moves only where there is room", () => {
    const fold = vi.fn<() => void>();
    const { result } = render([NAME_ASC, COUNT_DESC], { fold });
    const [first, second] = result.current.facets;

    first?.ellipsis?.onFold?.();

    expect(fold).toHaveBeenCalledTimes(1);
    expect(first?.ellipsis?.onMoveLeft).toBeUndefined();
    expect(first?.ellipsis?.onMoveRight).toBeDefined();
    expect(second?.ellipsis?.onMoveRight).toBeUndefined();
  });

  it("replaces a facet's sort with the row picked in its tree", () => {
    const { onChange, result } = render([NAME_ASC, COUNT_DESC]);

    result.current.facets[0]?.menu?.onValueChange(["NAME", "START"]);

    expect(onChange).toHaveBeenCalledWith([
      { sortDirection: "ASC", sortKey: "START" },
      COUNT_DESC,
    ]);
  });

  it("adds a sort ticked in the opener's tree after the others", () => {
    const { onChange, result } = render([NAME_ASC]);

    result.current.menu.onValueChange(["NAME", "COUNT"]);

    expect(onChange).toHaveBeenCalledWith([
      NAME_ASC,
      { sortDirection: "ASC", sortKey: "COUNT" },
    ]);
  });

  it("keeps two sorts of one key apart", () => {
    const { result } = render([
      { sortDirection: "ASC", sortKey: "TAG", tag: "a" },
      { sortDirection: "ASC", sortKey: "TAG", tag: "b" },
    ]);

    expect(result.current.facets.map((facet) => facet.key)).toStrictEqual([
      "TAG|a",
      "TAG|b",
    ]);
  });
});
