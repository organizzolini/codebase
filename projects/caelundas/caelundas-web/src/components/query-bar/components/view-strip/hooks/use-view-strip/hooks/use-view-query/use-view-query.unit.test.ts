import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";
import { EMPTY_EVENT_FILTER } from "../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import { useViewQuery } from "./use-view-query";

import type { ViewSearch } from "../../../../../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";
import type { ViewQuery } from "./use-view-query.types";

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

  it("returns the opening view on the first pre-effect render of a bare link, and clears on reset", async () => {
    const opening: ViewSearch = {
      filter: EMPTY_EVENT_FILTER,
      group: [{ field: "tag:sign" }],
      sort: [{ direction: "asc", key: "name" }],
    };
    const seen: ViewQuery[] = [];
    const { getSearch, wrapper } = await createSearchWrapper();
    const { result } = renderHook(
      () => {
        const query = useViewQuery(opening);

        seen.push(query.value);

        return query;
      },
      { wrapper },
    );

    expect(seen[0]).toStrictEqual(opening);

    await waitFor(() => {
      expect(getSearch()).toMatchObject(opening);
    });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(result.current.value).toStrictEqual({
        filter: undefined,
        group: undefined,
        sort: undefined,
      });
    });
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
