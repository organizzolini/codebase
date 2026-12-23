import { describe, expect, it } from "vitest";

import { installRecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldScene,
  createSkyfieldStyle,
  createSkyfieldView,
  paintShapes,
} from "../../../../../../../../../testing/browser/skyfield-scene";

import {
  measureLabels,
  shapeHexadecansAndApsides,
  shapeSeasons,
  shapeSignLabels,
  shapeTicksArcAndSpokes,
} from "./skyfield-wheel.utilities";

import type { SkyfieldStyle } from "../../skyfield-canvas.types";
import type { SkyfieldShape } from "../use-skyfield-shapes/use-skyfield-shapes.types";
import type { SkyfieldView } from "../use-skyfield-view/use-skyfield-view.types";

const scene = createSkyfieldScene({
  seasonLabels: [
    {
      color: "#00000a",
      isActive: true,
      name: "Spring",
      point: [0, 0],
      slug: "spring",
    },
  ],
  signLabels: [{ point: [0, 0], sign: "aries" }],
  solarApsides: [
    { color: "#00000b", name: "Perihelion", point: [6, 0], slug: "perihelion" },
  ],
  wheelDivisions: [
    {
      color: "#00000c",
      kind: "quarter",
      labelPoint: [12, 0],
      name: "Equinox",
      points: [],
      slug: "vernal-equinox",
    },
  ],
});

const style = createSkyfieldStyle({
  eclipticColor: "#00000d",
  eclipticOpacity: 0.3,
});

const view = createSkyfieldView(scene);

/** The whole wheel inside the signs, bottom first. */
function shapeWheel(drawn: SkyfieldView, look: SkyfieldStyle): SkyfieldShape[] {
  return [
    ...shapeTicksArcAndSpokes(drawn, look, "emojis"),
    ...shapeSeasons(drawn),
    ...shapeHexadecansAndApsides(drawn, look),
  ];
}

describe("skyfield wheel utilities", () => {
  describe(shapeSignLabels, () => {
    it("puts an emoji at the sign's point", () => {
      const [sign] = shapeSignLabels(view, style, "emojis");

      expect(sign).toMatchObject({
        alpha: 0.3 * 3,
        key: "sign:aries",
        point: { x: 400, y: 200 },
        texts: [{ color: "#00000d", size: 13, y: 5 }],
      });
      expect(paintShapes(sign ? [sign] : []).named("fillText")).toHaveLength(1);
    });

    it("uses a tinted icon in glyph mode", () => {
      const [sign] = shapeSignLabels(
        view,
        { ...style, eclipticOpacity: 0 },
        "glyphs",
      );

      expect(sign).toMatchObject({
        alpha: 0.72,
        icons: [{ size: 15, x: -7.5, y: -7.5 }],
        texts: [],
      });
    });
  });

  describe(shapeTicksArcAndSpokes, () => {
    it("names each division, season and apsis", () => {
      const marks = shapeWheel(view, style).filter(
        (shape) => shape.kind === "mark",
      );

      expect(marks).toMatchObject([
        { alpha: 0.82, key: "division:vernal-equinox" },
        { alpha: 0.9, key: "season:spring", texts: [{ text: "SPRING" }] },
        { alpha: 0.85, key: "apsis:perihelion", reach: 4 },
      ]);
      expect(paintShapes(marks).named("fillText")).toHaveLength(3);
    });

    it("strokes each spoke under its own name, then the rest of the wheel", () => {
      const points = [
        [0, 0],
        [6, 0],
      ];
      const division = { labelPoint: [0, 0], name: "n", points };

      const view = createSkyfieldView(
        createSkyfieldScene({
          activeSeasonArc: { color: "#0000aa", points },
          hexadecans: [points],
          seasonLabels: [
            {
              color: "#0000dd",
              isActive: true,
              name: "spring",
              point: [0, 0],
              slug: "spring",
            },
          ],
          signSubdivisions: [points],
          wheelDivisions: [
            { ...division, color: "#0000bb", kind: "quarter", slug: "a" },
            { ...division, color: "#0000cc", kind: "cross-quarter", slug: "b" },
          ],
        }),
      );
      const recording = paintShapes(shapeWheel(view, createSkyfieldStyle()));
      const drawn = recording.calls.filter(
        (call) => call.name === "stroke" || call.name === "fillText",
      );

      expect(drawn.map((call) => call.name)).toStrictEqual([
        "stroke",
        "stroke",
        "stroke",
        "fillText",
        "stroke",
        "fillText",
        "fillText",
        "stroke",
      ]);
      expect(drawn[0]?.state).toMatchObject({
        lineDash: [2, 2],
        lineWidth: 0.7,
      });
      expect(drawn[1]?.state).toMatchObject({
        globalAlpha: 0.45,
        lineWidth: 4,
        strokeStyle: "#0000aa",
      });
      expect(drawn[2]?.state).toMatchObject({ lineDash: [], lineWidth: 1.3 });
      expect(drawn[4]?.state).toMatchObject({
        lineDash: [4, 4],
        lineWidth: 0.95,
      });
      expect(drawn[7]?.state).toMatchObject({
        lineDash: [2, 3],
        strokeStyle: "#fde68a",
      });
    });
  });

  describe(measureLabels, () => {
    it("boxes each label about its words", () => {
      installRecordingContext();

      const boxes = measureLabels([
        ...shapeSignLabels(view, style, "emojis"),
        ...shapeWheel(view, style),
      ]);
      const season = boxes.find(({ key }) => key === "season:spring");

      expect(boxes.map(({ key }) => key)).toHaveLength(4);
      // Six letters at the stub's 6 pixels each, centered on the point.
      expect(season?.box.left).toBeCloseTo(400 - 18);
      expect(season?.box.right).toBeCloseTo(400 + 18);
    });

    it("takes a diamond into an apsis's box", () => {
      installRecordingContext();

      const apsis = measureLabels(shapeWheel(view, style)).find(
        ({ key }) => key === "apsis:perihelion",
      );

      expect(apsis?.box.left).toBeCloseTo(500 - 4);
    });
  });
});
