import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useDayLevels } from "./use-day-levels";

describe(useDayLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useDayLevels());

    expect(result.current).toStrictEqual({
      listDayLevelItems: expect.any(Function) as unknown,
    });
  });
});
