import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarLoader } from "./use-calendar-loader";

describe(useCalendarLoader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarLoader());

    expect(result.current).toStrictEqual({
      toCalendarEvent: expect.anything(),
    });
  });
});
