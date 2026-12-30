import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createListedBody,
  createListedConstellation,
} from "../../../../../../../../../testing/browser/skyfield-scene";
import { useSkyfieldFraming } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing";
import { parseSkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";

import { useSkyfieldHiddenRows } from "./use-skyfield-hidden-rows";

import type { SkyfieldDetailsSnapshot } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";

const { listTargetBodySlugs } = renderHook(() => useSkyfieldFraming()).result
  .current;
const { findSkyfieldHiddenReason } = renderHook(() =>
  useSkyfieldHiddenRows(listTargetBodySlugs),
).result.current;

/** A loaded sky: all listed, only Lyra's figure drawn. */
const LYRA: SkyfieldDetailsSnapshot = {
  bodies: ["sun", "venus", "north_lunar_node", "lunar_apogee"].map((slug) =>
    createListedBody(slug),
  ),
  constellations: [
    createListedConstellation("Lyra", "Lyr"),
    createListedConstellation("Orion", "Ori"),
    createListedConstellation("Antlia", "Ant", 0),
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
    const { result } = renderHook(() =>
      useSkyfieldHiddenRows(listTargetBodySlugs),
    );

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
