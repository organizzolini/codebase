import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";

import { useOpenGroupLoader } from "./use-open-group-loader";

describe(useOpenGroupLoader, () => {
  it("reads the top level once, and again for nothing after a rerender", () => {
    const readLevels = vi.fn().mockResolvedValue([]);
    const readEvents = vi.fn().mockResolvedValue(undefined);
    const { rerender } = renderHook(() => {
      const held = useGroupLevelStore(
        { days: ["2026-03-01", "2026-03-31"] },
        new Set(),
        undefined,
      );

      useOpenGroupLoader({
        fail: vi.fn(),
        held,
        readers: { readEvents, readLevels },
      });
    });

    rerender();

    expect(readLevels).toHaveBeenCalledExactlyOnceWith({
      depth: 1,
      page: 1,
      parents: [],
    });
    expect(readEvents).not.toHaveBeenCalled();
  });
});
