import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarViewport } from "./use-calendar-viewport";

describe(useCalendarViewport, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarViewport());

    expect(result.current).toStrictEqual({
      isWideViewport: expect.anything(),
      subscribeToViewport: expect.anything(),
    });
  });
});
