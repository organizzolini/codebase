import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutParameters } from "./use-layout-parameters";

// Test files share a module registry: empty it so this file's mocks reach
// modules already loaded. `testing/setup.ts` empties it again after the file.
vi.hoisted(() => {
  vi.resetModules();
});

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => vi.fn<() => Promise<void>>(),
  useSearch: ((options: {
    select: (search: Record<string, unknown>) => unknown;
  }) => options.select({ layout: "week" })) as never,
}));

describe(useLayoutParameters, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutParameters("UTC"));

    expect(result.current).toStrictEqual({
      handleAllDayModeChange: expect.any(Function),
      handleColorsChange: expect.any(Function),
      handleCompareChange: expect.any(Function),
      handleDateChange: expect.any(Function),
      handleDayOpen: expect.any(Function),
      handleLayoutChange: expect.any(Function),
      handleRangeChange: expect.any(Function),
      handleScaleChange: expect.any(Function),
      handleSymbolsChange: expect.any(Function),
      params: expect.objectContaining({ layout: "week" }),
    });
  });
});
