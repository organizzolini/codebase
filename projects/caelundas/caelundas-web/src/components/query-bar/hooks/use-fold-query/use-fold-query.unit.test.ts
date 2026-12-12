import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../testing/render-with-search";

import { useFoldQuery } from "./use-fold-query";

describe(useFoldQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useFoldQuery(), { wrapper });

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

  it("reads no folded strip from a link that names none", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useFoldQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual([]);
    expect(result.current.isDefault).toBe(true);
  });

  it("reads the folded strips in the strips' order", async () => {
    const { wrapper } = await createSearchWrapper({ fold: "sort,select" });
    const { result } = renderHook(() => useFoldQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual(["select", "sort"]);
    expect(result.current.isDefault).toBe(false);
  });

  it("writes the folded strips as a list, in place", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({ page: 2 });
    const { result } = renderHook(() => useFoldQuery(), { wrapper });

    await act(async () => {
      result.current.onChange(["select", "group"]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({ fold: "select,group", page: 2 });
  });

  it("leaves the key out when no strip is folded, and on reset", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      fold: "group",
    });
    const { result } = renderHook(() => useFoldQuery(), { wrapper });

    await act(async () => {
      result.current.onReset();
      await Promise.resolve();
    });

    expect(getSearch().fold).toBeUndefined();
  });

  it("replaces the history entry for a fold", async () => {
    const { getHistoryLength, wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useFoldQuery(), { wrapper });
    const before = getHistoryLength();

    await act(async () => {
      result.current.onChange(["select"]);
      await Promise.resolve();
    });

    expect(getHistoryLength()).toBe(before);
  });
});
