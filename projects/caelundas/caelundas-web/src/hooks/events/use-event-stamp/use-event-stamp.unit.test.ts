import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventStamp } from "./use-event-stamp";

describe(useEventStamp, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventStamp());

    expect(result.current).toStrictEqual({
      formatDuration: expect.any(Function) as unknown,
      formatEventStamp: expect.any(Function) as unknown,
    });
  });
});
