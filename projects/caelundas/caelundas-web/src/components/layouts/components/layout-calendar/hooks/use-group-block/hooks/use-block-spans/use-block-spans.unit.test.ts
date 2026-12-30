import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

import { useBlockSpans } from "./use-block-spans";

describe(useBlockSpans, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBlockSpans());

    expect(result.current).toStrictEqual({
      getSpansOf: expect.any(Function),
      getSpanStyle: expect.any(Function),
    });
  });

  it("keeps each member the same across renders", () => {
    expect(readChangedMembers(() => useBlockSpans())).toStrictEqual([]);
  });
});
