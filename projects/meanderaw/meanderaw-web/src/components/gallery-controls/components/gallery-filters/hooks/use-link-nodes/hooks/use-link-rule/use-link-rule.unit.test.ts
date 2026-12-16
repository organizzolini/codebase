import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLinkRule } from "./use-link-rule";

describe(useLinkRule, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useLinkRule());

    expect(result.current).toStrictEqual({
      toLinkRule: expect.any(Function) as unknown,
    });
  });
});
