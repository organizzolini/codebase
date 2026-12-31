import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createSkyfieldFrame } from "../../../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldOrientation } from "./use-skyfield-orientation";

const { aimVectors, restorePoint, tiltCoordinates } = renderHook(() =>
  useSkyfieldOrientation(),
).result.current;

const OBLIQUITY = 23.44;

describe(useSkyfieldOrientation, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldOrientation());

    expect(result.current).toStrictEqual({
      aimVectors: expect.any(Function),
      restorePoint: expect.any(Function),
      tiltCoordinates: expect.any(Function),
    });
  });

  describe(tiltCoordinates, () => {
    it("hands back the very coordinates of a frame that turns nothing", () => {
      const coordinates = Float64Array.of(1, 2);

      expect(tiltCoordinates(createSkyfieldFrame(), coordinates)).toBe(
        coordinates,
      );
    });

    it("lays the ecliptic along the equator, its poles at the poles", () => {
      const tilted = tiltCoordinates(
        createSkyfieldFrame({ tiltDegrees: OBLIQUITY }),
        Float64Array.of(0, 0, 6, OBLIQUITY, 18, -OBLIQUITY, 18, 90 - OBLIQUITY),
      );

      expect(tilted[0]).toBeCloseTo(0, 9);
      expect(tilted[1]).toBeCloseTo(0, 9);
      expect(tilted[2]).toBeCloseTo(6, 9);
      expect(tilted[3]).toBeCloseTo(0, 9);
      expect(tilted[5]).toBeCloseTo(0, 9);
      expect(tilted[7]).toBeCloseTo(90, 5);
    });

    it("tilts a list again only for another tilt", () => {
      const coordinates = Float64Array.of(3, 4);
      const frame = createSkyfieldFrame({ tiltDegrees: OBLIQUITY });
      const tilted = tiltCoordinates(frame, coordinates);

      expect(
        tiltCoordinates({ ...frame, rotationDegrees: 80 }, coordinates),
      ).toBe(tilted);
      expect(
        tiltCoordinates({ ...frame, tiltDegrees: 9 }, coordinates),
      ).not.toStrictEqual(tilted);
    });
  });

  describe(aimVectors, () => {
    it.each([
      ["north", 1],
      ["south", -1],
    ] as const)(
      "brings what lies below the %s pole on screen to it",
      (pole, north) => {
        // Right ascension 8h is straight below the pole.
        const aimed = aimVectors(
          createSkyfieldFrame({ aimDegrees: 90, pole, rotationDegrees: 60 }),
          Float64Array.of(8, 0, 14, 0),
        );

        expect(aimed[0]).toBeCloseTo(0, 12);
        expect(aimed[1]).toBeCloseTo(0, 12);
        expect(aimed[2]).toBeCloseTo(north, 12);
        // A quarter turn east of it stays there.
        expect(aimed[4]).toBeCloseTo(1, 12);
      },
    );
  });

  describe(restorePoint, () => {
    it("undoes the tilt and the aim", () => {
      const point = restorePoint(
        createSkyfieldFrame({
          aimDegrees: 90,
          rotationDegrees: 90,
          tiltDegrees: OBLIQUITY,
        }),
        [0, 90],
      );

      // The pole is aimed at ecliptic longitude 90 degrees.
      expect(point[0]).toBeCloseTo(6, 6);
      expect(point[1]).toBeCloseTo(OBLIQUITY, 6);
    });

    it("leaves a point as it is where nothing is turned", () => {
      const point = [25, 3] as const;

      expect(restorePoint(createSkyfieldFrame(), point)).toBe(point);
    });
  });
});
