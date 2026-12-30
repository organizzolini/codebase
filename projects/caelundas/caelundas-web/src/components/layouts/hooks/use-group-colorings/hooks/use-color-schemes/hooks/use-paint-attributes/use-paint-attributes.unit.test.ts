import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { usePaintAttributes } from "./use-paint-attributes";

describe(usePaintAttributes, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintAttributes());

    expect(result.current).toStrictEqual({
      paintAttributes: expect.any(Function),
    });
  });

  it("returns the same functions across a rerender", () => {
    expect(readChangedMembers(() => usePaintAttributes())).toStrictEqual([]);
  });
});
