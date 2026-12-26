import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSearchWrapper } from "../../../../../../../testing/render-with-search";

import { useSkyfieldCameraTarget } from "./use-skyfield-camera-target";

describe(useSkyfieldCameraTarget, () => {
  it("returns its result", async () => {
    const { wrapper } = await createSearchWrapper({});
    const { result } = renderHook(() => useSkyfieldCameraTarget(), { wrapper });

    expect(result.current).toStrictEqual({
      symbols: "glyphs",
      target: expect.any(Object) as unknown,
    });
  });
});
