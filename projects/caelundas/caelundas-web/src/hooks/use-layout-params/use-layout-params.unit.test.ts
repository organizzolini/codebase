import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutParams } from "./use-layout-params";

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => vi.fn<() => Promise<void>>(),
  useSearch: ((options: {
    select: (search: Record<string, unknown>) => unknown;
  }) => options.select({ layout: "week" })) as never,
}));

describe(useLayoutParams, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLayoutParams("UTC"));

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
