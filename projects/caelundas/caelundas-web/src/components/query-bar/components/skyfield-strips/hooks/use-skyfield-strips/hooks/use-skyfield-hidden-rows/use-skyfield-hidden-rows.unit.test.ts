import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { parseSkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldHiddenRows } from "./use-skyfield-hidden-rows";

import type { SkyfieldDetailsSnapshot } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";

const { findSkyfieldHiddenReason } = renderHook(() => useSkyfieldHiddenRows())
  .result.current;

/** A plotted body of the loaded details. */
function body(slug: string): SkyfieldDetailsSnapshot["bodies"][number] {
  return {
    color: "#fff",
    declinationDegrees: 0,
    eclipticLongitudeDegrees: 0,
    glyph: "☉",
    name: slug,
    radius: 7,
    rightAscensionHours: 0,
    signDegrees: 4,
    signName: "Aries",
    slug,
  };
}

/** A listed constellation, with one star unless it has no figure. */
function constellation(
  name: string,
  designation: string,
  starCount = 1,
): SkyfieldDetailsSnapshot["constellations"][number] {
  const star = {
    colorIndex: 0,
    declinationDegrees: 28,
    hipparcosNumber: 677,
    magnitude: 2,
    rightAscensionHours: 0.1,
  };

  return {
    designation,
    edgeCount: starCount,
    isZodiac: false,
    name,
    starCount,
    stars: starCount === 0 ? [] : [star],
  };
}

/** A loaded sky: all listed, only Lyra's figure drawn. */
const LYRA: SkyfieldDetailsSnapshot = {
  bodies: ["sun", "venus", "north_lunar_node", "lunar_apogee"].map((slug) =>
    body(slug),
  ),
  constellations: [
    constellation("Lyra", "Lyr"),
    constellation("Orion", "Ori"),
    constellation("Antlia", "Ant", 0),
  ],
  drawnConstellations: new Set(["lyra"]),
  drawnStars: new Set([677]),
  namedStars: [
    {
      declinationDegrees: -16.72,
      hipparcosNumber: 32_349,
      name: "Sirius",
      rightAscensionHours: 6.752,
    },
  ],
};

describe(useSkyfieldHiddenRows, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldHiddenRows());

    expect(result.current).toStrictEqual({
      findSkyfieldHiddenReason: expect.any(Function) as unknown,
      markHiddenSkyfieldRows: expect.any(Function) as unknown,
    });
  });

  describe("findSkyfieldHiddenReason", () => {
    // The almanac lists Ceres too, which the sky cannot draw.
    const almanac = {
      ...EMPTY_SKYFIELD_ALMANAC,
      bodies: ["sun", "venus", "ceres", "north_lunar_node", "lunar_apogee"],
    };
    const loaded = { almanac, details: LYRA };
    const unloaded = {
      almanac: EMPTY_SKYFIELD_ALMANAC,
      details: EMPTY_SKYFIELD_DETAILS,
    };

    it.each([
      ["body:sun", undefined],
      ["body:mars", "filter"],
      ["body:ceres", "sky"],
      ["body:north_lunar_node", undefined],
      ["body:lunar_apogee", undefined],
      ["aspect:trine:ceres:sun", "sky"],
      ["aspect:trine:ceres:mars", "filter"],
      ["aspect:trine:lunar_apogee:north_lunar_node", undefined],
      ["aspect:trine:sun:venus", undefined],
      ["aspect:trine:mars:venus", "filter"],
      ["eclipse:solar", "filter"],
      ["constellation:lyra", undefined],
      ["constellation:orion", "sky"],
      ["star:677", undefined],
      ["star:32349", "sky"],
      ["sign:leo", undefined],
      ["season:spring", undefined],
      ["division:beltane", undefined],
      ["apsis:aphelion", undefined],
      ["sky:whole", undefined],
    ])("says why %s is hidden: %s, once loaded", (written, reason) => {
      const target = parseSkyfieldTarget(written);

      expect(target).toBeDefined();
      expect(findSkyfieldHiddenReason(target, loaded)).toBe(reason);
      expect(findSkyfieldHiddenReason(target, unloaded)).toBeUndefined();
    });

    it("marks nothing while playback has only filled in the bodies", () => {
      const details = { ...EMPTY_SKYFIELD_DETAILS, bodies: [] };

      for (const written of [
        "body:sun",
        "body:ceres",
        "constellation:lyra",
        "star:677",
      ]) {
        expect(
          findSkyfieldHiddenReason(parseSkyfieldTarget(written), {
            almanac,
            details,
          }),
        ).toBeUndefined();
      }
    });
  });
});
