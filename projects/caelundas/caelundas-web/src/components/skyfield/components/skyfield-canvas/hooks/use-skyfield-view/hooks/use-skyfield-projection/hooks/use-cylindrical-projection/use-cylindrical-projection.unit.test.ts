import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldFrame } from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { useCylindricalProjection } from "./use-cylindrical-projection";

const { measureRadian, projectOntoCylinder } = renderHook(() =>
  useCylindricalProjection(),
).result.current;

describe(useCylindricalProjection, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useCylindricalProjection());

    expect(result.current).toStrictEqual({
      computeCylindricalBackdrop: expect.any(Function) as unknown,
      computeCylindricalView: expect.any(Function) as unknown,
      computeRectangle: expect.any(Function) as unknown,
      measureRadian: expect.any(Function) as unknown,
      projectOntoCylinder: expect.any(Function) as unknown,
      unprojectFromCylinder: expect.any(Function) as unknown,
    });
  });

  describe(projectOntoCylinder, () => {
    it("answers x and y in turn, NaN where the sky is not drawn", () => {
      const places = projectOntoCylinder(
        createSkyfieldFrame({ projection: "mercator" }),
        Float64Array.of(12, 0, 12, 89.5),
      );

      expect([...places]).toStrictEqual([400, 300, Number.NaN, Number.NaN]);
    });
  });

  describe(measureRadian, () => {
    it("narrows with the standard parallel on an even grid alone", () => {
      const frame = createSkyfieldFrame({ standardParallelDegrees: 60 });

      expect(
        measureRadian({ ...frame, projection: "equirectangular" }),
      ).toBeCloseTo(25, 9);
      expect(measureRadian({ ...frame, projection: "mercator" })).toBe(50);
    });
  });
});
