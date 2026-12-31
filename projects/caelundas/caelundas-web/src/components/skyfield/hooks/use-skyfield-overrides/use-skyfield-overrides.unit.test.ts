import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SKYFIELD_PROJECTIONS } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";

import { useSkyfieldOverrides } from "./use-skyfield-overrides";

import type { SkyfieldOverrides } from "../use-skyfield/use-skyfield.types";

function readSkyfieldOverrides(
  search: Readonly<Record<string, unknown>>,
): SkyfieldOverrides {
  return renderHook(() =>
    useSkyfieldOverrides(),
  ).result.current.readSkyfieldOverrides(search);
}

describe(useSkyfieldOverrides, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldOverrides());

    expect(result.current).toStrictEqual({
      readSkyfieldOverrides: expect.any(Function),
    });
  });

  describe("the link's settings", () => {
    it("reads the background colors with or without the #, as lowercase #rrggbb", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.bottom": "#ABC",
          "skyfield.top": "112233",
        }),
      ).toMatchObject({
        backgroundBottomColor: "#aabbcc",
        backgroundTopColor: "#112233",
      });
    });

    it("reads an all-digit color written with the #", () => {
      expect(
        readSkyfieldOverrides({ "skyfield.top": "#123456" }),
      ).toMatchObject({
        backgroundTopColor: "#123456",
      });
    });

    it("falls back for a number, which the router makes of 1e5 and cannot give back", () => {
      for (const value of [123_456, 1e5, 100, 0]) {
        expect(readSkyfieldOverrides({ "skyfield.top": value })).toMatchObject({
          backgroundTopColor: "#04060f",
        });
      }
    });

    it("falls back to the default colors for anything that is not hexadecimal", () => {
      for (const value of [
        "red",
        "12345",
        "#12345g",
        'red"/><script>',
        "#fff;x",
        "",
        true,
        null,
        [1],
      ]) {
        expect(
          readSkyfieldOverrides({
            "skyfield.bottom": value,
            "skyfield.top": value,
          }),
        ).toMatchObject({
          backgroundBottomColor: "#0d1533",
          backgroundTopColor: "#04060f",
        });
      }
    });

    it("reads skyfield.constellations as normalized names, and only from text", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.constellations": "Zodiac, Ursa Major,canis-major,,",
        }).constellations,
      ).toStrictEqual(["zodiac", "ursa_major", "canis_major"]);
      expect(
        readSkyfieldOverrides({ "skyfield.constellations": 5 }).constellations,
      ).toStrictEqual(["all"]);
    });

    it("draws every figure by default, the zodiac or none when asked", () => {
      expect(readSkyfieldOverrides({}).constellations).toStrictEqual(["all"]);
      expect(
        readSkyfieldOverrides({ "skyfield.constellations": "zodiac" })
          .constellations,
      ).toStrictEqual(["zodiac"]);
      expect(
        readSkyfieldOverrides({ "skyfield.constellations": "" }).constellations,
      ).toStrictEqual([]);
      expect(
        readSkyfieldOverrides({ "skyfield.constellations": "none" })
          .constellations,
      ).toStrictEqual([]);
      expect(
        readSkyfieldOverrides({ "skyfield.constellations": "zodiac,none" })
          .constellations,
      ).toStrictEqual([]);
    });
  });

  it("reads a field of view up to a whole map's widest, 750°", () => {
    expect(readSkyfieldOverrides({ "skyfield.vFov": 750 })).toMatchObject({
      verticalFieldOfViewDegrees: 750,
    });
    expect(readSkyfieldOverrides({ "skyfield.vFov": 751 })).toMatchObject({
      verticalFieldOfViewDegrees: 90,
    });
  });

  describe("the projection", () => {
    it.each(SKYFIELD_PROJECTIONS)("reads $name", ({ name }) => {
      expect(
        readSkyfieldOverrides({ "skyfield.projection": name }),
      ).toMatchObject({
        projection: name,
      });
    });

    it.each([undefined, "globe", "Mercator", 5])(
      "falls back to stereographic for %o",
      (value) => {
        expect(
          readSkyfieldOverrides({ "skyfield.projection": value }),
        ).toMatchObject({
          projection: "stereographic",
        });
      },
    );

    it.each([
      [{}, "north"],
      [{ "skyfield.lat": -40 }, "north"],
      [{ "skyfield.pole": "north" }, "north"],
      [{ "skyfield.pole": "south" }, "south"],
      [{ "skyfield.pole": "east" }, "north"],
    ])("reads the pole of %o as %s", (search, pole) => {
      expect(readSkyfieldOverrides(search)).toMatchObject({ pole });
    });

    it.each([
      [undefined, 0],
      [0, 0],
      [80, 80],
      [81, 0],
      [-1, 0],
      ["40", 0],
    ])("reads a standard parallel of %o as %d", (value, degrees) => {
      expect(
        readSkyfieldOverrides({ "skyfield.standardParallel": value }),
      ).toMatchObject({
        standardParallelDegrees: degrees,
      });
    });
  });

  describe("the figures' line style", () => {
    it("defaults to faint, thin, pale blue lines", () => {
      expect(readSkyfieldOverrides({})).toMatchObject({
        lineColor: "#ffffff",
        lineOpacity: 0.24,
        lineWidth: 0.8,
        rejectedKeys: [],
      });
    });

    it("reads the color like the background's, with or without the #", () => {
      expect(
        readSkyfieldOverrides({ "skyfield.lineColor": "#F80" }),
      ).toMatchObject({
        lineColor: "#ff8800",
        rejectedKeys: [],
      });
      expect(
        readSkyfieldOverrides({ "skyfield.lineColor": "102040" }).lineColor,
      ).toBe("#102040");
    });

    it("clamps an opacity or a width out of range", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.lineOpacity": 3,
          "skyfield.lineWidth": 50,
        }),
      ).toMatchObject({ lineOpacity: 1, lineWidth: 10, rejectedKeys: [] });
      expect(
        readSkyfieldOverrides({
          "skyfield.lineOpacity": -1,
          "skyfield.lineWidth": -2,
        }),
      ).toMatchObject({ lineOpacity: 0, lineWidth: 0, rejectedKeys: [] });
    });

    it("falls back to the default for a value it cannot read, and names its key", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.lineColor": 123_456,
          "skyfield.lineOpacity": "half",
          "skyfield.lineWidth": "thick",
        }),
      ).toMatchObject({
        lineColor: "#ffffff",
        lineOpacity: 0.24,
        lineWidth: 0.8,
        rejectedKeys: [
          "skyfield.lineColor",
          "skyfield.lineOpacity",
          "skyfield.lineWidth",
        ],
      });
    });
  });

  describe("the opacities", () => {
    it("draws the sky faintly by default", () => {
      expect(readSkyfieldOverrides({})).toMatchObject({ skyOpacity: 0.25 });
    });

    it("reads skyfield.opacity, clamped to 0 and 1", () => {
      expect(readSkyfieldOverrides({ "skyfield.opacity": 0.3 })).toMatchObject({
        skyOpacity: 0.3,
      });
      expect(readSkyfieldOverrides({ "skyfield.opacity": 3 })).toMatchObject({
        skyOpacity: 1,
      });
    });

    it("falls back to the default for a value it cannot read", () => {
      expect(
        readSkyfieldOverrides({ "skyfield.opacity": "dim" }),
      ).toMatchObject({
        skyOpacity: 0.25,
      });
    });

    it("ignores the calendar opacity an old link carries", () => {
      expect(
        readSkyfieldOverrides({ "skyfield.surfaceOpacity": 0.2 }),
      ).not.toHaveProperty("surfaceOpacity");
    });
  });

  describe("the ecliptic", () => {
    it("is on by default, in a faint white dashed default style", () => {
      expect(readSkyfieldOverrides({})).toMatchObject({
        ecliptic: true,
        eclipticColor: "#ffffff",
        eclipticOpacity: 0.12,
        eclipticWidth: 1,
      });
    });

    it("turns off for skyfield.ecliptic=false, and reads and clamps its style", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.ecliptic": false,
          "skyfield.eclipticColor": "#abc",
          "skyfield.eclipticOpacity": 2,
          "skyfield.eclipticWidth": -1,
        }),
      ).toMatchObject({
        ecliptic: false,
        eclipticColor: "#aabbcc",
        eclipticOpacity: 1,
        eclipticWidth: 0,
        rejectedKeys: [],
      });
    });

    it("falls back for a style it cannot read, and names its key", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.ecliptic": "yes",
          "skyfield.eclipticColor": "orange",
          "skyfield.lineWidth": "thick",
        }),
      ).toMatchObject({
        ecliptic: true,
        eclipticColor: "#ffffff",
        rejectedKeys: ["skyfield.lineWidth", "skyfield.eclipticColor"],
      });
    });
  });

  describe("the star cards", () => {
    it("shows them unless the link turns them off", () => {
      expect(readSkyfieldOverrides({}).starCards).toBe(true);
      expect(
        readSkyfieldOverrides({ "skyfield.starCards": false }).starCards,
      ).toBe(false);
    });
  });

  describe("the constellation boundaries", () => {
    it("draws the lines and the boundaries by default, in a faint thin white", () => {
      expect(readSkyfieldOverrides({})).toMatchObject({
        boundaries: true,
        boundaryColor: "#ffffff",
        boundaryOpacity: 0.24,
        boundaryWidth: 0.8,
        lines: true,
        rejectedKeys: [],
      });
    });

    it("reads the switches and the style, clamping a number out of range", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.boundaries": false,
          "skyfield.boundaryColor": "#F80",
          "skyfield.boundaryOpacity": 3,
          "skyfield.boundaryWidth": 99,
          "skyfield.lines": false,
        }),
      ).toMatchObject({
        boundaries: false,
        boundaryColor: "#ff8800",
        boundaryOpacity: 1,
        boundaryWidth: 10,
        lines: false,
        rejectedKeys: [],
      });
    });

    it("falls back for a style it cannot read, and names its key once", () => {
      expect(
        readSkyfieldOverrides({
          "skyfield.boundaryColor": "chartreuse",
          "skyfield.boundaryOpacity": "abc",
          "skyfield.boundaryWidth": "thick",
        }),
      ).toMatchObject({
        boundaryColor: "#ffffff",
        boundaryOpacity: 0.24,
        boundaryWidth: 0.8,
        rejectedKeys: [
          "skyfield.boundaryColor",
          "skyfield.boundaryOpacity",
          "skyfield.boundaryWidth",
        ],
      });
    });
  });
});
