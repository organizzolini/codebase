import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useGroupQuery } from "./use-group-query";

describe(useGroupQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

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

  it("reads the levels the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      group: [["type"]],
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual([["type"]]);
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a grouping from the first page, as a new history entry", async () => {
    const { getHistoryLength, getSearch, wrapper } = await createSearchWrapper({
      fold: ["group"],
      page: 3,
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange([["type"]]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      fold: ["group"],
      group: [["type"]],
    });
    expect(getSearch()).not.toHaveProperty("filter");
    expect(getSearch().page).toBeUndefined();
    expect(getHistoryLength()).toBe(before + 1);
  });

  it("never adds a filter rule for the tags a level narrows to", async () => {
    const { getSearch, wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([["sun"]]);
      await Promise.resolve();
    });

    expect(getSearch().group).toStrictEqual([["sun"]]);
    expect(getSearch()).not.toHaveProperty("filter");
  });

  it("drops an empty grouping from the link, the default standing for none", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      group: [["type"]],
      page: 2,
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([]);
      await Promise.resolve();
    });

    expect(getSearch().group).toBeUndefined();
    expect(getSearch().page).toBeUndefined();
  });

  it("clears the grouping to the default on reset", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: ["group"],
      group: [["type"]],
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch().group).toBeUndefined();
    expect(getSearch().fold).toStrictEqual(["group"]);
  });
});
