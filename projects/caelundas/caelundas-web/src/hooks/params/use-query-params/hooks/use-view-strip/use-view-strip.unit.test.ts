import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import { createSearchWrapper } from "../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import { toLinkedEventFilter } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities";

import { useViewStrip } from "./use-view-strip";
import { resolveViews } from "./use-view-strip.utilities";

import type { RenderedSearch } from "../../../../../../testing/render-with-search";
import type { EventFilterQuery } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseViewStripResult } from "./use-view-strip.types";

const FACETS = [
  facet({
    id: "lunar",
    name: "Lunar",
    values: [
      facetValue({
        count: 4,
        depth: 1,
        id: "monthly",
        name: "Phase",
        path: "Phase",
      }),
    ],
  }),
];

const [LUNAR] = resolveViews(FACETS);

/**
 * Renders the hook on a link, with the router a page gives it.
 */
async function renderStrip(
  query: EventFilterQuery,
  search: Readonly<Record<string, unknown>> = {},
): Promise<{
  getSearch: RenderedSearch["getSearch"];
  result: { current: UseViewStripResult };
}> {
  const { getSearch, wrapper } = await createSearchWrapper({
    filter: query,
    ...search,
  });
  const { result } = renderHook(
    () => useViewStrip({ effectiveFilter: query, facets: FACETS }),
    { wrapper },
  );

  return { getSearch, result };
}

const ANY_ARRAY: unknown = expect.any(Array);
const ANY_FUNCTION: unknown = expect.any(Function);
const ANY_STRING: unknown = expect.any(String);

describe(useViewStrip, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useViewStrip({ facets: FACETS }), {
      wrapper,
    });

    expect(result.current).toStrictEqual({
      active: ANY_STRING,
      activeIcon: ANY_STRING,
      handleValueChange: ANY_FUNCTION,
      items: ANY_ARRAY,
      value: ANY_ARRAY,
    });
  });

  it("names the view the filter, group and sort match, and ticks it", async () => {
    const { result } = await renderStrip(LUNAR?.filter ?? EMPTY_EVENT_FILTER, {
      group: LUNAR?.group,
      sort: LUNAR?.sort,
    });

    await waitFor(() => {
      expect(result.current.active).toBe("Lunar Phases");
    });

    expect(result.current.value).toStrictEqual([LUNAR?.id]);
  });

  it("lists the views the facets have the tags for, with an icon on each", async () => {
    const { result } = await renderStrip(EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.items.length).toBeGreaterThan(0);
    });

    expect(result.current.items.map((item) => item.label)).toContain(
      "Lunar Phases",
    );
    expect(result.current.items.every((item) => item.icon !== undefined)).toBe(
      true,
    );
  });

  it("names All Events when nothing is filtered, grouped or sorted", async () => {
    const { result } = await renderStrip(EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.active).toBe("All Events");
    });
  });

  it("names a change away from a view Custom", async () => {
    const { result } = await renderStrip(LUNAR?.filter ?? EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.active).toBe("Custom");
    });

    expect(result.current.value).toStrictEqual([]);
  });

  it("writes the filter, group and sort of the view picked, and says so", async () => {
    const { getSearch, result } = await renderStrip(EMPTY_EVENT_FILTER);

    await waitFor(() => {
      expect(result.current.items.length).toBeGreaterThan(0);
    });

    expect(result.current.handleValueChange([LUNAR?.id ?? ""])).toBe(true);

    await waitFor(() => {
      expect(getSearch().sort).toStrictEqual(LUNAR?.sort);
    });

    expect(getSearch().filter).toStrictEqual(
      toLinkedEventFilter(LUNAR?.filter ?? EMPTY_EVENT_FILTER),
    );
    expect(getSearch().group).toStrictEqual(LUNAR?.group);
  });

  it("writes nothing for a view the data lacks, and says so", async () => {
    const { getSearch, result } = await renderStrip(EMPTY_EVENT_FILTER);
    const before = getSearch();

    expect(result.current.handleValueChange([])).toBe(false);
    expect(result.current.handleValueChange(["narnia"])).toBe(false);
    expect(getSearch()).toStrictEqual(before);
  });
});
