import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldMarks } from "./use-skyfield-marks";

describe(useSkyfieldMarks, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldMarks());

    expect(result.current).toStrictEqual({ iconsLoaded: 0 });
  });
});
