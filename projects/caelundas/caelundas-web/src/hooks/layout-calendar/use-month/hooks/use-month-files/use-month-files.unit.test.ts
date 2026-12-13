import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMonthFiles } from "./use-month-files";

describe(useMonthFiles, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMonthFiles());

    expect(result.current).toStrictEqual({
      clampDays: expect.any(Function),
      fileByWeek: expect.any(Function),
      getEventDays: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useMonthFiles());
    const first = result.current;

    rerender();

    expect(result.current.clampDays).toBe(first.clampDays);
    expect(result.current.fileByWeek).toBe(first.fileByWeek);
    expect(result.current.getEventDays).toBe(first.getEventDays);
  });
});
