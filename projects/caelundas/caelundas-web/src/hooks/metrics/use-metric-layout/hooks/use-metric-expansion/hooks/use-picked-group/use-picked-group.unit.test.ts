import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickedGroup } from "./use-picked-group";

describe(usePickedGroup, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePickedGroup());

    expect(result.current).toStrictEqual({
      toPickedGroup: expect.any(Function) as unknown,
    });
  });
});
