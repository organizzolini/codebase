import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupKeys } from "./use-group-keys";

describe(useGroupKeys, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupKeys());

    expect(result.current).toStrictEqual({
      getDominantColor: expect.any(Function) as unknown,
      getPrimaryKey: expect.any(Function) as unknown,
      getRootPlace: expect.any(Function) as unknown,
    });
  });
});
