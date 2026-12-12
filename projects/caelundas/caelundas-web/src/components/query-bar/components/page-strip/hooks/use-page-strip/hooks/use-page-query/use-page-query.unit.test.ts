import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../../../testing/render-with-search";

import { usePageQuery } from "./use-page-query";

describe(usePageQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => usePageQuery(), { wrapper });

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

  it("reads the first page of a hundred rows from a link that names none", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => usePageQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({ page: 1, size: 100 });
    expect(result.current.isDefault).toBe(true);
  });

  it("reads the page and size the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      page: 2,
      "page.size": 50,
    });
    const { result } = renderHook(() => usePageQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({ page: 2, size: 50 });
    expect(result.current.isDefault).toBe(false);
  });

  it("writes a page, leaving the first to the default", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: "group",
    });
    const { result } = renderHook(() => usePageQuery(), { wrapper });

    await act(async () => {
      result.current.onChange({ page: 3 });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ fold: "group", page: 3 });

    await act(async () => {
      result.current.onChange({ page: 1 });
      await Promise.resolve();
    });

    expect(getSearch().page).toBeUndefined();
    expect(getSearch()).toMatchObject({ fold: "group" });
  });

  it("stays on the page it is on when a change names neither page nor size", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({ page: 3 });
    const { result } = renderHook(() => usePageQuery(), { wrapper });

    await act(async () => {
      result.current.onChange({});
      await Promise.resolve();
    });

    expect(getSearch().page).toBe(3);
  });

  it("starts over at the first page on a new size", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({ page: 4 });
    const { result } = renderHook(() => usePageQuery(), { wrapper });

    await act(async () => {
      result.current.onChange({ size: 500 });
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ "page.size": 500 });
    expect(getSearch().page).toBeUndefined();
  });

  it("clears the page and size to the default on reset", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      page: 2,
      "page.size": 50,
    });
    const { result } = renderHook(() => usePageQuery(), { wrapper });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch().page).toBeUndefined();
    expect(getSearch()["page.size"]).toBeUndefined();
  });

  it("adds a history entry for a page", async () => {
    const { getHistoryLength, wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => usePageQuery(), { wrapper });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange({ page: 2 });
      await Promise.resolve();
    });

    expect(getHistoryLength()).toBe(before + 1);
  });
});
