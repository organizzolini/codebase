import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupPages } from "./use-group-pages";

describe(useGroupPages, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupPages());

    expect(result.current).toStrictEqual({
      reducePageActions: expect.any(Function) as unknown,
    });
  });
});
