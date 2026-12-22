import { describe, expect, it } from "vitest";

import { findConstellation, pickNearest } from "./skyfield-hit.utilities";

const ORION = {
  designation: "Ori",
  edgeCount: 1,
  isZodiac: false,
  name: "Orion",
  starCount: 0,
  stars: [],
};

describe("the hit helpers", () => {
  describe("picking the nearest", () => {
    it.each([2, 2.3])(
      "takes the one drawn on top when it is no more than half a pixel farther, at %s",
      (distance) => {
        const candidates = [
          { distance: 2, found: "under" },
          { distance, found: "over" },
        ];

        expect(pickNearest(candidates, 0.5)).toBe("over");
      },
    );

    it("takes the nearer one when the one on top is clearly farther", () => {
      const candidates = [
        { distance: 1, found: "under" },
        { distance: 3, found: "over" },
      ];

      expect(pickNearest(candidates, 0.5)).toBe("under");
    });
  });

  describe("finding a constellation by name", () => {
    it.each(["Ori", "Orion"])(
      "finds the constellation a figure names %s",
      (key) => {
        expect(
          findConstellation(
            {
              bodies: [],
              constellations: [ORION],
              drawnConstellations: new Set(),
              drawnStars: new Set(),
              namedStars: [],
            },
            key,
          ),
        ).toBe(ORION);
      },
    );

    it("finds nothing for a name the details lack", () => {
      expect(
        findConstellation(
          {
            bodies: [],
            constellations: [ORION],
            drawnConstellations: new Set(),
            drawnStars: new Set(),
            namedStars: [],
          },
          "Lyra",
        ),
      ).toBeUndefined();
    });
  });
});
