import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSkyfieldAlmanacRecords } from "./use-skyfield-almanac-records";

describe(useSkyfieldAlmanacRecords, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldAlmanacRecords());

    expect(result.current).toStrictEqual({
      addAllowedBodySlugs: expect.any(Function) as unknown,
      recordAspectChords: expect.any(Function) as unknown,
      recordBodyEvents: expect.any(Function) as unknown,
      recordLuminaryEvents: expect.any(Function) as unknown,
      recordSignAndWheelAttributes: expect.any(Function) as unknown,
    });
  });
});
