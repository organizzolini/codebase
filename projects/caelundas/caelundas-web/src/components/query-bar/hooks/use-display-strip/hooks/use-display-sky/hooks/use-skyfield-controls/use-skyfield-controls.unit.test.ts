import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SKY_DEFAULTS, SKY_SLIDERS } from "./skyfield-controls.constants";
import { useSkyfieldControls } from "./use-skyfield-controls";

import type { ConstellationListing } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldControlsResult } from "./use-skyfield-controls.types";

const LISTING: readonly ConstellationListing[] = [
  { name: "Aries", region: "zodiac", zodiac: true },
  { name: "Leo", region: "zodiac", zodiac: true },
  { name: "Orion", region: "equatorial", zodiac: false },
  { name: "Ursa Major", region: "northern", zodiac: false },
];

function controls(): UseSkyfieldControlsResult {
  return renderHook(() => useSkyfieldControls()).result.current;
}

describe(useSkyfieldControls, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldControls());

    expect(result.current).toStrictEqual({
      listShownFigures: expect.any(Function),
      roundToStep: expect.any(Function),
      toBoundariesChange: expect.any(Function),
      toConstellationsChange: expect.any(Function),
      toEclipticChange: expect.any(Function),
      toggleFigure: expect.any(Function),
      toLinesChange: expect.any(Function),
      toResetChange: expect.any(Function),
      toSkyParameterChange: expect.any(Function),
      toVisibilityChange: expect.any(Function),
    });
  });

  describe("the sliders", () => {
    it("start on a step of their range, so the readout is the default", () => {
      const offGrid: string[] = [];

      for (const slider of SKY_SLIDERS) {
        const fallback = SKY_DEFAULTS[slider.key];

        if (
          typeof fallback === "number" &&
          controls().roundToStep(fallback, slider.step) !== fallback
        ) {
          offGrid.push(slider.key);
        }
      }

      expect(offGrid).toStrictEqual([]);
    });
  });

  describe("roundToStep", () => {
    it("rounds to the decimals of the step", () => {
      expect(controls().roundToStep(0.1 * 3, 0.1)).toBe(0.3);
      expect(controls().roundToStep(12.4, 1)).toBe(12);
    });
  });

  describe("toConstellationsChange", () => {
    it("removes all, the default, writes the zodiac and none, and joins the rest", () => {
      expect(controls().toConstellationsChange(["all"])).toStrictEqual({
        "skyfield.constellations": undefined,
      });
      expect(controls().toConstellationsChange(["zodiac"])).toStrictEqual({
        "skyfield.constellations": "zodiac",
      });
      expect(controls().toConstellationsChange([])).toStrictEqual({
        "skyfield.constellations": "none",
      });
      expect(
        controls().toConstellationsChange(["zodiac", "ursa_major"]),
      ).toStrictEqual({
        "skyfield.constellations": "zodiac,ursa_major",
      });
    });
  });

  describe("listShownFigures", () => {
    it("lists the names a choice of figures draws", () => {
      expect([...controls().listShownFigures(["all"], LISTING)]).toHaveLength(
        4,
      );
      expect([
        ...controls().listShownFigures(["zodiac"], LISTING),
      ]).toStrictEqual(["Aries", "Leo"]);
      expect([
        ...controls().listShownFigures(["ursa_major"], LISTING),
      ]).toStrictEqual(["Ursa Major"]);
      expect([...controls().listShownFigures([], LISTING)]).toStrictEqual([]);
    });
  });

  describe("toggleFigure", () => {
    it("hides one figure of all, naming the zodiac when it is what is left whole", () => {
      expect(controls().toggleFigure(["all"], LISTING, "Orion")).toStrictEqual([
        "zodiac",
        "ursa_major",
      ]);
    });

    it("hides a zodiac figure, naming each of the rest", () => {
      expect(controls().toggleFigure(["all"], LISTING, "Leo")).toStrictEqual([
        "aries",
        "orion",
        "ursa_major",
      ]);
    });

    it("shows a hidden figure, saying all once every one shows", () => {
      expect(
        controls().toggleFigure(["zodiac", "orion"], LISTING, "Ursa Major"),
      ).toStrictEqual(["all"]);
    });

    it("shows a figure among none", () => {
      expect(controls().toggleFigure([], LISTING, "Orion")).toStrictEqual([
        "orion",
      ]);
    });
  });

  describe("toEclipticChange", () => {
    it("removes the key to draw the ecliptic and writes false to hide it", () => {
      expect(controls().toEclipticChange(true)).toStrictEqual({
        "skyfield.ecliptic": undefined,
      });
      expect(controls().toEclipticChange(false)).toStrictEqual({
        "skyfield.ecliptic": false,
      });
    });
  });

  describe("toLinesChange", () => {
    it("removes the key to draw the lines and writes false to hide them", () => {
      expect(controls().toLinesChange(true)).toStrictEqual({
        "skyfield.lines": undefined,
      });
      expect(controls().toLinesChange(false)).toStrictEqual({
        "skyfield.lines": false,
      });
    });
  });

  describe("toBoundariesChange", () => {
    it("writes true to draw the boundaries and removes the key to hide them", () => {
      expect(controls().toBoundariesChange(true)).toStrictEqual({
        "skyfield.boundaries": true,
      });
      expect(controls().toBoundariesChange(false)).toStrictEqual({
        "skyfield.boundaries": undefined,
      });
    });
  });

  describe("toVisibilityChange", () => {
    it("removes sky to show the sky and writes off to hide it", () => {
      expect(controls().toVisibilityChange(true)).toStrictEqual({
        skyfield: undefined,
      });
      expect(controls().toVisibilityChange(false)).toStrictEqual({
        skyfield: "off",
      });
    });
  });

  describe("toSkyParameterChange", () => {
    it("writes a setting, and removes it when it is set back to its default", () => {
      expect(controls().toSkyParameterChange("skyfield.lat", 45)).toStrictEqual(
        {
          "skyfield.lat": 45,
        },
      );
      expect(controls().toSkyParameterChange("skyfield.lat", 90)).toStrictEqual(
        {
          "skyfield.lat": undefined,
        },
      );
      expect(
        controls().toSkyParameterChange("skyfield.top", "#04060F"),
      ).toStrictEqual({
        "skyfield.top": undefined,
      });
      expect(
        controls().toSkyParameterChange("skyfield.top", "#ffffff"),
      ).toStrictEqual({
        "skyfield.top": "#ffffff",
      });
    });
  });

  describe("boundary settings", () => {
    it("removes a boundary setting set back to its default", () => {
      expect(
        controls().toSkyParameterChange("skyfield.boundaryOpacity", 0.12),
      ).toStrictEqual({ "skyfield.boundaryOpacity": undefined });
      expect(
        controls().toSkyParameterChange("skyfield.boundaryWidth", 2),
      ).toStrictEqual({ "skyfield.boundaryWidth": 2 });
      expect(
        controls().toSkyParameterChange("skyfield.boundaryColor", "#FFFFFF"),
      ).toStrictEqual({ "skyfield.boundaryColor": undefined });
    });
  });

  describe("toResetChange", () => {
    it("removes every key the controls set", () => {
      const change = controls().toResetChange();

      expect(Object.values(change).every((value) => value === undefined)).toBe(
        true,
      );
      expect(Object.keys(change)).toContain("skyfield.constellations");
      expect(Object.keys(change)).toContain("skyfield.lat");
      expect(Object.keys(change)).toStrictEqual(
        expect.arrayContaining([
          "skyfield.boundaries",
          "skyfield.boundaryColor",
          "skyfield.boundaryOpacity",
          "skyfield.boundaryWidth",
          "skyfield.lines",
        ]),
      );
    });
  });
});
