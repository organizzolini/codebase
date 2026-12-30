import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { usePaintValues } from "./use-paint-values";

describe(usePaintValues, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintValues());

    expect(result.current).toStrictEqual({
      paintValues: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    expect(readChangedMembers(() => usePaintValues())).toStrictEqual([]);
  });
});
