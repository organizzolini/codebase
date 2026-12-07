import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import { useViewQuery } from "./use-view-query";

describe(useViewQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: expect.anything(),
    });
  });

  it("reads no view from a link that names none", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({
      filter: undefined,
      group: undefined,
      sort: undefined,
    });
    expect(result.current.isDefault).toBe(true);
  });

  it("reads the group and sort the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      group: [{ field: "tag:type" }],
      sort: [{ direction: "asc", key: "name" }],
    });
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toMatchObject({
      group: [{ field: "tag:type" }],
      sort: [{ direction: "asc", key: "name" }],
    });
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a picked view's filter, group and sort together, from the first page", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: "group",
      page: 3,
    });
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      result.current.onChange({
        filter: EMPTY_EVENT_FILTER,
        group: [{ field: "tag:type" }],
        sort: [{ direction: "desc", key: "count" }],
      });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      filter: EMPTY_EVENT_FILTER,
      fold: "group",
      group: [{ field: "tag:type" }],
      sort: [{ direction: "desc", key: "count" }],
    });
    expect(getSearch().page).toBeUndefined();
  });

  it("clears the view's three keys and the page on reset", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: "group",
      group: [{ field: "tag:type" }],
      page: 2,
      sort: [{ direction: "asc", key: "name" }],
    });
    const { result } = renderHook(() => useViewQuery(), { wrapper });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    const search = getSearch();

    expect(search.filter).toBeUndefined();
    expect(search.group).toBeUndefined();
    expect(search.sort).toBeUndefined();
    expect(search.page).toBeUndefined();
    expect(search.fold).toBe("group");
  });

  it("adds a history entry for a view", async () => {
    const { getHistoryLength, wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useViewQuery(), { wrapper });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({
        filter: EMPTY_EVENT_FILTER,
        group: [{ field: "tag:type" }],
        sort: undefined,
      });
      await Promise.resolve();
    });

    expect(getHistoryLength()).toBe(before + 1);
  });
});
