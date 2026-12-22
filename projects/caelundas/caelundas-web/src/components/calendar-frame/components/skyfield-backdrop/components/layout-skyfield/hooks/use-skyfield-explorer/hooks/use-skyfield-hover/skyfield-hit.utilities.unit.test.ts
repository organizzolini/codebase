import { describe, expect, it } from "vitest";

import { findConstellation } from "./skyfield-hit.utilities";

const ORION = {
  designation: "Ori",
  edgeCount: 1,
  isZodiac: false,
  name: "Orion",
  starCount: 0,
  stars: [],
};

describe(findConstellation, () => {
  it.each(["Ori", "Orion"])(
    "finds the constellation a figure names %s",
    (key) => {
      expect(
        findConstellation({ bodies: [], constellations: [ORION] }, key),
      ).toBe(ORION);
    },
  );

  it("finds nothing for a name the details lack", () => {
    expect(
      findConstellation({ bodies: [], constellations: [ORION] }, "Lyra"),
    ).toBeUndefined();
  });
});
