import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createSearchWrapper,
  watchScroll,
} from "../../../../../../../../../testing/render-with-search";

import { useOpenQuery } from "./use-open-query";

describe(useOpenQuery, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useOpenQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toStrictEqual({
      onChange: expect.any(Function),
      value: expect.anything(),
    });
  });

  it("reads no open group from a link that names none", async () => {
    const { wrapper } = await createSearchWrapper();
    const { result } = renderHook(() => useOpenQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual([]);
  });

  it("reads the open groups the link holds", async () => {
    const { wrapper } = await createSearchWrapper({
      open: ["/0:Body", "/0:Body/1:Sign"],
    });
    const { result } = renderHook(() => useOpenQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual(["/0:Body", "/0:Body/1:Sign"]);
  });

  it("writes the open groups in place, dropping a child of a closed parent", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      pagination: { page: 2, size: 100 },
    });
    const { result } = renderHook(() => useOpenQuery(), { wrapper });

    await act(async () => {
      result.current.onChange(["/0:Body/1:Sign", "/0:Type"]);
      await Promise.resolve();
    });

    expect(getSearch()).toMatchObject({
      open: ["/0:Type"],
      pagination: { page: 2, size: 100 },
    });
  });

  it("keeps the page where it is scrolled", async () => {
    const scrollTo = watchScroll();
    const { getSearch, wrapper } = await createSearchWrapper(
      {},
      { hasScroll: true },
    );
    const { result } = renderHook(() => useOpenQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });
    scrollTo.mockClear();

    await act(async () => {
      result.current.onChange(["/0:Type"]);
      await Promise.resolve();
    });

    expect(getSearch().open).toStrictEqual(["/0:Type"]);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("leaves the key out when no group is open", async () => {
    const { getSearch, wrapper } = await createSearchWrapper({
      open: ["/0:Body"],
    });
    const { result } = renderHook(() => useOpenQuery(), { wrapper });

    await act(async () => {
      result.current.onChange([]);
      await Promise.resolve();
    });

    expect(getSearch()).not.toHaveProperty("open");
  });
});
