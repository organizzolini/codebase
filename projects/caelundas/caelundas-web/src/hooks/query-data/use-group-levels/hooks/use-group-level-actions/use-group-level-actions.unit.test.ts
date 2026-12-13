import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";

import { useGroupLevelActions } from "./use-group-level-actions";

describe(useGroupLevelActions, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupLevelActions(
        useGroupLevelStore(
          { days: ["2026-03-01", "2026-03-31"] },
          new Set(),
          undefined,
        ),
        { readEvents: vi.fn(), readLevels: vi.fn() },
      ),
    );

    expect(result.current).toStrictEqual({
      error: null,
      expandAll: expect.any(Function),
      fail: expect.any(Function),
      loadMore: expect.any(Function),
      loadMoreEvents: expect.any(Function),
    });
  });
});
