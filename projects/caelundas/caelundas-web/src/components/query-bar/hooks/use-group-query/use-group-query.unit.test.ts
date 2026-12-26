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
      value: { levels: [] },
    });
  });

  it("reads the levels the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      grouping: { levels: ["type"] },
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({ levels: ["type"] });
    expect(result.current.isDefault).toBe(false);
  });
});
