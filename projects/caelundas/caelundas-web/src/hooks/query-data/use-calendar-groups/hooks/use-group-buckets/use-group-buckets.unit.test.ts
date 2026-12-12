import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupBuckets } from "./use-group-buckets";

const COMPARE = (left: string, right: string): number =>
  left.localeCompare(right);

describe(useGroupBuckets, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useGroupBuckets({ compareNatural: COMPARE }),
    );

    expect(result.current).toStrictEqual({
      compareGroups: expect.any(Function),
      compareKeyedFirst: expect.any(Function),
      createBucket: expect.any(Function),
      getDominantColor: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() =>
      useGroupBuckets({ compareNatural: COMPARE }),
    );
    const first = result.current;

    rerender();

    expect(result.current.compareGroups).toBe(first.compareGroups);
    expect(result.current.compareKeyedFirst).toBe(first.compareKeyedFirst);
    expect(result.current.createBucket).toBe(first.createBucket);
    expect(result.current.getDominantColor).toBe(first.getDominantColor);
  });
});
