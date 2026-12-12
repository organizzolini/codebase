import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventIndent } from "./use-event-indent";

describe(useEventIndent, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventIndent());

    expect(result.current).toStrictEqual({
      getEventIndent: expect.anything(),
    });
  });
});
