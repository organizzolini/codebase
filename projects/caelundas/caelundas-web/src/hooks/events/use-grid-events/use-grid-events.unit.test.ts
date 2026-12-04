import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGridEvents } from "./use-grid-events";

describe(useGridEvents, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGridEvents());

    expect(result.current).toStrictEqual({
      toCalendarEvents: expect.any(Function) as unknown,
    });
  });
});
