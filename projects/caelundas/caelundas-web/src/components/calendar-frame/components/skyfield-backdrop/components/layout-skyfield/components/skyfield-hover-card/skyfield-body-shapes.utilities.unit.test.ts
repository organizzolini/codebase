import { describe, expect, it } from "vitest";

import {
  formatApsisShape,
  formatDignityShape,
  formatHeliosShape,
  formatLunarPhaseShape,
  formatMotionShape,
  formatSynodicShape,
} from "./skyfield-body-shapes.utilities";

describe("skyfield-body-shapes.utilities", () => {
  it("formats dignity, helios, apsis, lunar phase, motion, and synodic SVG shapes", () => {
    expect(formatDignityShape(5, "domicile")).toContain(
      'data-dignity="domicile"',
    );
    expect(formatHeliosShape(6, "perihelion")).toContain(
      'data-helios="perihelion"',
    );
    expect(formatApsisShape(5, "perigee")).toContain(
      'data-lunar-apsis="perigee"',
    );
    expect(formatLunarPhaseShape(5, "full", 180)).toContain(
      'data-lunar-illumination="100%"',
    );
    expect(formatMotionShape(4, "retrograde")).toContain(
      'data-motion-direction="counterclockwise"',
    );
    expect(formatSynodicShape(4, "brightest")).toContain(
      'data-synodic="brightest"',
    );
  });
});
