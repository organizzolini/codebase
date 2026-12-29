import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldOptions } from "../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldRequestInput } from "./use-skyfield-request-input";

describe(useSkyfieldRequestInput, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldRequestInput({
        currentTimeMs: 0,
        hidden: true,
        options: createSkyfieldOptions({ interactive: false }),
      }),
    );

    expect(result.current).toStrictEqual({
      almanac: undefined,
      baseInput: undefined,
      resolveSkyfieldTimeMs: expect.any(Function) as unknown,
    });
  });
});
