import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { fieldRule, filterGroup } from "../../../../testing/event-filters";
import { createSearchWrapper } from "../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { useFilterQuery } from "./use-filter-query";

import type { SearchWrapper } from "../../../../testing/render-with-search";
import type { EventFilterQuery } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  UseFilterQueryOptions,
  UseFilterQueryResult,
} from "./use-filter-query.types";

const HOURS = filterGroup("and", fieldRule("hour", "between", [22, 23]));

/**
 * A filter holding the rule the Group facet owns for the body root.
 */
function owned(value: string[]): EventFilterQuery {
  return {
    ...EMPTY_EVENT_FILTER,
    rules: [
      {
        id: "group:tag:body",
        operator: "has_any_of",
        path: ["tag:body"],
        type: "rule",
        value,
      },
    ],
  };
}

/**
 * Renders the hook on a link, once the router has settled.
 */
async function setup(
  search: Parameters<typeof createSearchWrapper>[0] = {},
  options: UseFilterQueryOptions = {},
): Promise<SearchWrapper & { result: { current: UseFilterQueryResult } }> {
  const harness = await createSearchWrapper(search);
  const hook = renderHook(() => useFilterQuery(options), {
    wrapper: harness.wrapper,
  });

  await act(async () => {
    await Promise.resolve();
  });

  return { ...harness, result: hook.result };
}

describe(useFilterQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useFilterQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: EMPTY_EVENT_FILTER,
    });
  });

  it("reads the link's filter, else the default view's", async () => {
    const linked = await setup({ filter: HOURS });
    const standing = await setup({}, { effectiveFilter: HOURS });

    expect(linked.result.current.value).toStrictEqual(HOURS);
    expect(linked.result.current.isDefault).toBe(false);
    expect(standing.result.current.value).toStrictEqual(HOURS);
    expect(standing.result.current.isDefault).toBe(true);
  });

  it("writes the filter in place, from the first page", async () => {
    const { getHistoryLength, getSearch, result } = await setup({
      fold: "filter",
      page: 3,
    });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange(HOURS);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ filter: HOURS, fold: "filter" });
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before);
  });

  it("keeps the grouping when no owned rule changed", async () => {
    const group = [{ field: "tag:body", tags: ["sun", "moon"] }];
    const { getSearch, result } = await setup({
      filter: owned(["sun", "moon"]),
      group,
    });

    await act(async () => {
      result.current.onChange(owned(["sun", "moon"]));
      await Promise.resolve();
    });

    expect(getSearch().group).toStrictEqual(group);
  });

  it("moves a level's tags to an edited owned rule's values", async () => {
    const { getSearch, result } = await setup({
      filter: owned(["sun", "moon"]),
      group: [{ field: "tag:body", tags: ["sun", "moon"] }],
    });

    await act(async () => {
      result.current.onChange(owned(["sun"]));
      await Promise.resolve();
    });

    expect(getSearch().group).toStrictEqual([
      { field: "tag:body", tags: ["sun"] },
    ]);
  });

  it("picks the whole root once its owned rule is removed or left empty", async () => {
    const { getSearch, result } = await setup({
      filter: owned(["sun", "moon"]),
      group: [{ field: "tag:body", tags: ["sun", "moon"] }],
    });

    await act(async () => {
      result.current.onChange(EMPTY_EVENT_FILTER);
      await Promise.resolve();
    });

    expect(getSearch().group).toStrictEqual([{ field: "tag:body" }]);
  });

  it("reads a lone value and drops the empty ones of a list", async () => {
    const scalar: EventFilterQuery = {
      ...EMPTY_EVENT_FILTER,
      rules: [
        {
          id: "group:tag:body",
          operator: "has_any_of",
          path: ["tag:body"],
          type: "rule",
          value: "sun",
        },
      ],
    };

    const lone = await setup({
      filter: scalar,
      group: [{ field: "tag:body", tags: ["sun"] }],
    });

    await act(async () => {
      lone.result.current.onChange(EMPTY_EVENT_FILTER);
      await Promise.resolve();
    });

    expect(lone.getSearch().group).toStrictEqual([{ field: "tag:body" }]);

    const listed = await setup({
      filter: owned(["sun", "", "moon"]),
      group: [{ field: "tag:body", tags: ["sun", "moon"] }],
    });

    await act(async () => {
      listed.result.current.onChange(owned(["sun", ""]));
      await Promise.resolve();
    });

    expect(listed.getSearch().group).toStrictEqual([
      { field: "tag:body", tags: ["sun"] },
    ]);
  });

  it("drops the filter on reset, so the default view's stands, and moves the grouping with it", async () => {
    const { getSearch, result } = await setup(
      {
        filter: owned(["sun"]),
        group: [{ field: "tag:body", tags: ["sun"] }],
        page: 2,
      },
      { effectiveFilter: EMPTY_EVENT_FILTER },
    );

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch()).not.toHaveProperty("filter");
    expect(getSearch().page).toBeUndefined();
    expect(getSearch().group).toStrictEqual([{ field: "tag:body" }]);
  });
});
