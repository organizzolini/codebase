import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventQueryFilterRules } from "./use-event-query-filter-rules";

describe(useEventQueryFilterRules, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventQueryFilterRules());

    expect(result.current).toStrictEqual({
      isPickOn: expect.anything(),
      scopeFilter: expect.anything(),
      togglePick: expect.anything(),
    });
  });
});
