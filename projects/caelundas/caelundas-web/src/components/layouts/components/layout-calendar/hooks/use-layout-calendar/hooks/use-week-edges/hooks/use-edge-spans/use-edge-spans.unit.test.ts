import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useEdgeSpans } from "./use-edge-spans";

const getZonedMidnight = vi.fn<(day: string, timeZone: string) => Date>();

describe(useEdgeSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEdgeSpans(getZonedMidnight));

    expect(result.current).toStrictEqual({
      getEndEdge: expect.any(Function),
      getStartEdge: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    expect(
      readChangedMembers(() => useEdgeSpans(getZonedMidnight)),
    ).toStrictEqual([]);
  });
});
