import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../testing/render-with-search";

import { useSortQuery } from "./use-sort-query";

describe(useSortQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useSortQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      isDefault: true,
      onChange: expect.any(Function),
      onReset: expect.any(Function),
      value: [],
    });
  });

  it("reads the link's sorts as levels of the API's input", async () => {
    const { wrapper } = await createSearchWrapper({
      sort: [
        { direction: "desc", key: "start" },
        { direction: "asc", key: "tag", tag: "tag:body" },
      ],
    });
    const { result } = renderHook(() => useSortQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual([
      { sortDirection: "DESC", sortKey: "START" },
      { sortDirection: "ASC", sortKey: "TAG", tag: "tag:body" },
    ]);
    expect(result.current.isDefault).toBe(false);
  });

  it("writes the levels as the link's sorts, from the first page, as a new history entry", async () => {
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
      fold: "sort",
      page: 3,
    });
    const { result } = renderHook(() => useSortQuery(), { wrapper });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange([{ sortDirection: "ASC", sortKey: "NAME" }]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      fold: "sort",
      sort: [{ direction: "asc", key: "name" }],
    });
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("drops an empty sort from the link, the default standing for none", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      page: 2,
      sort: [{ direction: "asc", key: "name" }],
    });
    const { result } = renderHook(() => useSortQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([]);
      await Promise.resolve();
    });

    expect(getSearch().sort).toBeUndefined();
    expect(getSearch().page).toBeUndefined();
  });

  it("drops levels that name no key, so no empty sort is written", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      sort: [{ direction: "asc", key: "name" }],
    });
    const { result } = renderHook(() => useSortQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([{ sortDirection: "ASC" }]);
      await Promise.resolve();
    });

    expect(getSearch()).not.toHaveProperty("sort");
  });

  it("treats a link with an empty sort as the default", async () => {
    const { wrapper } = await createSearchWrapper({ sort: [] });
    const { result } = renderHook(() => useSortQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.isDefault).toBe(true);
    expect(result.current.value).toStrictEqual([]);
  });

  it("clears the sort to the default on reset", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: "sort",
      sort: [{ direction: "desc", key: "count" }],
    });
    const { result } = renderHook(() => useSortQuery(), { wrapper });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch().sort).toBeUndefined();
    expect(getSearch().fold).toBe("sort");
  });
});
