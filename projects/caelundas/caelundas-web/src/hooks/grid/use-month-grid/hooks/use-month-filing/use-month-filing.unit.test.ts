import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useMonthFiling } from "./use-month-filing";

describe(useMonthFiling, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMonthFiling());

    expect(result.current).toStrictEqual({
      clampDays: expect.any(Function) as unknown,
      fileByWeek: expect.any(Function) as unknown,
    });
  });
});
