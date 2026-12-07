import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useCalendarColorings } from "./use-calendar-colorings";

describe(useCalendarColorings, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCalendarColorings());

    expect(result.current).toStrictEqual({
      colorEvents: expect.anything(),
      createColorScheme: expect.anything(),
      createDatePicker: expect.anything(),
      createGroupColors: expect.anything(),
    });
  });
});
