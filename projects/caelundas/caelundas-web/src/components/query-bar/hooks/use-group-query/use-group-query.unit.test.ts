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
      value: { facets: [] },
    });
  });

  it("reads the facets the link names", async () => {
    const { wrapper } = await createSearchWrapper({
      grouping: { facets: ["type"] },
    });
    const { result } = renderHook(() => useGroupQuery(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.value).toStrictEqual({ facets: ["type"] });
    expect(result.current.isDefault).toBe(false);
  });
});
