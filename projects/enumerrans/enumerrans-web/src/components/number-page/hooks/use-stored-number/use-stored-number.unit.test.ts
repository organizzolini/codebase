import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStoredNumber } from "./use-stored-number";

const { isStoredNumber } = renderHook(() => useStoredNumber()).result.current;

describe(useStoredNumber, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStoredNumber());

    expect(result.current).toStrictEqual({
      isStoredNumber: expect.any(Function) as unknown,
    });
  });

  it("holds the whole integers from 1 to 1000000", () => {
    expect(isStoredNumber(1)).toBe(true);
    expect(isStoredNumber(1_000_000)).toBe(true);
    expect(isStoredNumber(0)).toBe(false);
    expect(isStoredNumber(1_000_001)).toBe(false);
    expect(isStoredNumber(1.5)).toBe(false);
  });
});
