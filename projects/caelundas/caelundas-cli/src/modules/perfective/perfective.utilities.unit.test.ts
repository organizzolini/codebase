import { describe, expect, it } from "vitest";

import {
  azimuthElevationBodies,
  bodies,
} from "../caelundas/caelundas.constants";

import { detectorFamilies } from "./perfective.constants";
import { ephemerisNeedsFor } from "./perfective.utilities";

import type { DetectorFamily } from "./perfective.types";

describe(ephemerisNeedsFor, () => {
  const only = (
    ...families: DetectorFamily[]
  ): ReturnType<typeof ephemerisNeedsFor> =>
    ephemerisNeedsFor(new Set(families));

  it("needs every body and each feature's bodies for every family", () => {
    const needs = ephemerisNeedsFor(new Set(detectorFamilies));

    expect(needs.coordinateBodies).toStrictEqual(bodies);
    expect(needs.azimuthElevationBodies).toStrictEqual(azimuthElevationBodies);
    expect(needs.distanceBodies).toStrictEqual(["sun", "moon"]);
    expect(needs.illuminationBodies).toStrictEqual([
      "mercury",
      "venus",
      "mars",
    ]);
  });

  it.each(["aspects", "ingresses", "retrogrades"] as const)(
    "needs every body's coordinates and no other feature for %s alone",
    (family) => {
      expect(only(family)).toStrictEqual({
        azimuthElevationBodies: [],
        coordinateBodies: bodies,
        distanceBodies: [],
        illuminationBodies: [],
      });
    },
  );

  it("needs the Sun and Moon, horizon and distance, for eclipses alone", () => {
    expect(only("eclipses")).toStrictEqual({
      azimuthElevationBodies: ["sun", "moon"],
      coordinateBodies: ["moon", "sun"],
      distanceBodies: ["sun", "moon"],
      illuminationBodies: [],
    });
  });

  it("needs only the Sun's horizon for twilights alone", () => {
    expect(only("twilights")).toStrictEqual({
      azimuthElevationBodies: ["sun"],
      coordinateBodies: ["sun"],
      distanceBodies: [],
      illuminationBodies: [],
    });
  });

  it("needs the inner planets' illumination and coordinates for phases alone", () => {
    expect(only("phases")).toStrictEqual({
      azimuthElevationBodies: [],
      coordinateBodies: ["mars", "mercury", "sun", "venus"],
      distanceBodies: [],
      illuminationBodies: ["mercury", "venus", "mars"],
    });
  });

  it("joins what several families need, in the order the full lists keep", () => {
    expect(only("solarCycle", "lunarCycle")).toStrictEqual({
      azimuthElevationBodies: [],
      coordinateBodies: ["moon", "sun"],
      distanceBodies: ["sun", "moon"],
      illuminationBodies: [],
    });
  });

  it("needs nothing when no family runs", () => {
    expect(only()).toStrictEqual({
      azimuthElevationBodies: [],
      coordinateBodies: [],
      distanceBodies: [],
      illuminationBodies: [],
    });
  });
});
