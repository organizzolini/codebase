import { describe, expect, it } from "vitest";

import {
  createRecordingContext,
  installRecordingContext,
} from "../../../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldFrame,
  createSkyfieldPen,
  createSkyfieldScene,
  createSkyfieldStyle,
} from "../../../../../../../../../../../testing/browser/skyfield-scene";

import {
  drawSignLabels,
  drawWheel,
  listSignLabels,
  listWheelLabels,
  measureSkyfieldLabels,
} from "./skyfield-labels.utilities";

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
  signLabels: [{ edge: "start", point: [0, 0], sign: "aries" }],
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

const ecliptic = { eclipticColor: "#00000d", eclipticOpacity: 0.3 };

describe("skyfield labels utilities", () => {
  describe(listSignLabels, () => {
    it("puts an emoji at the sign's point", () => {
      const [sign] = listSignLabels(scene, createSkyfieldFrame(), ecliptic);

      expect(sign).toMatchObject({
        alpha: 0.3 * 3,
        key: "sign:aries",
        point: { x: 400, y: 200 },
        texts: [{ color: "#00000d", size: 13, y: 5 }],
      });
    });

    it("uses a tinted icon in glyph mode", () => {
      const [sign] = listSignLabels(
        { ...scene, symbols: "glyphs" },
        createSkyfieldFrame(),
        {
          ...ecliptic,
          eclipticOpacity: 0,
        },
      );

      expect(sign).toMatchObject({
        alpha: 0.72,
        icons: [{ size: 15, x: -7.5, y: -7.5 }],
        texts: [],
      });
    });
  });

  describe(listWheelLabels, () => {
    it("names each division, season and apsis", () => {
      const labels = listWheelLabels(scene, createSkyfieldFrame());

      expect(labels).toMatchObject([
        { alpha: 0.82, key: "division:vernal-equinox" },
        { alpha: 0.9, key: "season:spring", texts: [{ text: "SPRING" }] },
        { alpha: 0.85, diamond: "#00000b", key: "apsis:perihelion" },
      ]);
    });
  });

  describe(measureSkyfieldLabels, () => {
    it("boxes each label about its words", () => {
      installRecordingContext();

      const boxes = measureSkyfieldLabels(scene, createSkyfieldFrame());
      const season = boxes.find(({ key }) => key === "season:spring");

      expect(boxes.map(({ key }) => key)).toHaveLength(4);
      // Six letters at the stub's 6 pixels each, centered on the point.
      expect(season?.box.left).toBeCloseTo(400 - 18);
      expect(season?.box.right).toBeCloseTo(400 + 18);
    });
  });

  describe(drawSignLabels, () => {
    it("draws each sign's mark", () => {
      const recording = createRecordingContext();

      drawSignLabels(
        createSkyfieldPen(recording.context),
        scene,
        createSkyfieldStyle(),
      );

      expect(recording.named("fillText")).toHaveLength(1);
    });
  });

  describe(drawWheel, () => {
    it("draws the division, season and apsis", () => {
      const recording = createRecordingContext();

      drawWheel(createSkyfieldPen(recording.context), scene);

      expect(recording.named("fillText")).toHaveLength(3);
    });
  });
  it("strokes each spoke under its own name, then the rest of the wheel", () => {
    const recording = installRecordingContext();
    const points = [
      [0, 0],
      [6, 0],
    ];
    const division = { labelPoint: [0, 0], name: "n", points };

    drawWheel(
      createSkyfieldPen(recording.context),
      createSkyfieldScene({
        activeSeasonArc: { color: "#0000aa", points, slug: "spring" },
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
    expect(drawn[0]?.state).toMatchObject({ lineDash: [2, 2], lineWidth: 0.7 });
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
