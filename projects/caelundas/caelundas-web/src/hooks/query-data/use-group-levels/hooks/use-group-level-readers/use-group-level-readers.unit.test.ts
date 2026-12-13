import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";

import { useGroupLevelReaders } from "./use-group-level-readers";

const DAYS: readonly [string, string] = ["2026-03-01", "2026-03-31"];

describe(useGroupLevelReaders, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupLevelReaders(
        useGroupLevelStore({ days: DAYS }, new Set(), undefined),
        vi.fn(),
      ),
    );

    expect(result.current).toStrictEqual({
      readEvents: expect.any(Function),
      readLevels: expect.any(Function),
    });
  });
});
