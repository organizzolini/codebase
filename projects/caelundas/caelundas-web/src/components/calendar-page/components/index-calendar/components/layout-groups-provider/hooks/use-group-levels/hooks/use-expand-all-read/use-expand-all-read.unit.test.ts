import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../../../../../../../testing/api/query-client";

import { useExpandAllRead } from "./use-expand-all-read";

describe(useExpandAllRead, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useExpandAllRead(null, vi.fn()), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      error: null,
      expandAll: expect.any(Function),
      retry: expect.any(Function),
    });
  });

  it("reads nothing without a tree", async () => {
    const { result } = renderHook(() => useExpandAllRead(null, vi.fn()), {
      wrapper: createQueryWrapper(),
    });

    await expect(
      result.current.expandAll(1, new AbortController().signal),
    ).resolves.toStrictEqual([]);
  });
});
