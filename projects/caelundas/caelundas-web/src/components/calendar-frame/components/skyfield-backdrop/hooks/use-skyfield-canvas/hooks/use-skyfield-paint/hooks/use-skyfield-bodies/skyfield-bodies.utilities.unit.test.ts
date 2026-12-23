import { describe, expect, it } from "vitest";

import { createRecordingContext } from "../../../../../../../../../../../testing/browser/recording-context";
import {
  createSkyfieldPen,
  createSkyfieldScene,
} from "../../../../../../../../../../../testing/browser/skyfield-scene";

import {
  computeEclipticLongitude,
  computeSeparation,
  drawAspects,
  drawBodies,
  drawEclipses,
} from "./skyfield-bodies.utilities";

const mars = {
  color: "#ff0000",
  name: "Mars",
  point: [0, 0] as const,
  radius: 5,
  slug: "mars",
};

const body = { color: "#ffffff", radius: 5 };
const bodies = [
  { ...body, name: "Sun", point: [0, 0] as const, slug: "sun" },
  { ...body, name: "Moon", point: [6, 0] as const, slug: "moon" },
];
const aspect = {
  bodyASlug: "sun",
  bodyBSlug: "moon",
  bodySlugs: ["sun", "moon"],
  color: "#00000a",
  eventId: "1",
  glyph: "□",
  group: "minor",
  name: "Square",
  slug: "square",
} as const;
const almanac = {
  aspects: [aspect],
  bodies: [],
  bodyEvents: new Map(),
  eclipses: [
    {
      color: "#00000b",
      eventId: "2",
      glyph: "🌑",
      kind: "solar",
      name: "Total solar eclipse",
    },
  ],
  signs: [],
  wheel: [],
} as const;

describe("bodies utilities", () => {
  describe(computeEclipticLongitude, () => {
    it("is zero at the equinox and the tilt's worth along at hour 6", () => {
      expect(computeEclipticLongitude([0, 0])).toBeCloseTo(0);
      expect(computeEclipticLongitude([6, 23.44])).toBeCloseTo(90);
    });
  });

  describe(computeSeparation, () => {
    it("is the shorter way round", () => {
      expect(computeSeparation([1, 0], [23, 0])).toBeLessThan(180);
      expect(computeSeparation([0, 0], [12, 0])).toBeCloseTo(180);
    });
  });

  describe(drawAspects, () => {
    const scene = createSkyfieldScene({}, { almanac, bodies });

    it("joins two bodies with a straight dashed chord and a badge", () => {
      const recording = createRecordingContext();

      drawAspects(createSkyfieldPen(recording.context), scene);

      const [chord] = recording.named("stroke");

      expect(recording.named("moveTo")[0]?.args).toStrictEqual([400, 200]);
      expect(chord?.state).toMatchObject({
        globalAlpha: 0.6,
        lineDash: [4, 4],
      });
      expect(recording.named("fillText")[0]?.args[0]).toMatch(/°$/u);
      // The dark disc behind the badge is only for glyph icons.
      expect(recording.named("arc")).toHaveLength(0);
    });

    it("brightens the hovered chord and backs a glyph badge", () => {
      const recording = createRecordingContext();

      drawAspects(createSkyfieldPen(recording.context), {
        ...scene,
        highlight: "aspect:square:sun:moon",
        symbols: "glyphs",
      });

      expect(recording.named("stroke")[0]?.state).toMatchObject({
        globalAlpha: 1,
        lineWidth: 2.8,
      });
      expect(recording.named("arc")[0]?.args[2]).toBe(8);
    });

    it("draws nothing for a body that is not in the sky", () => {
      const recording = createRecordingContext();

      drawAspects(createSkyfieldPen(recording.context), {
        ...scene,
        bodies: [],
      });

      expect(recording.calls).toHaveLength(0);
    });
  });

  describe(drawEclipses, () => {
    it("draws a glow, a dashed chord and the eclipse's name", () => {
      const recording = createRecordingContext();
      const scene = createSkyfieldScene(
        {},
        { almanac, bodies, highlight: "eclipse:solar" },
      );

      drawEclipses(createSkyfieldPen(recording.context), scene);

      expect(recording.named("stroke").map((call) => call.state)).toMatchObject(
        [
          { globalAlpha: 0.24, lineDash: [], lineWidth: 6 },
          { globalAlpha: 1, lineDash: [6, 3], lineWidth: 2.8 },
        ],
      );
      expect(recording.named("fillText")[0]?.args[0]).toContain(
        "Total solar eclipse",
      );
    });

    it("needs both the Sun and the Moon", () => {
      const recording = createRecordingContext();

      drawEclipses(
        createSkyfieldPen(recording.context),
        createSkyfieldScene({}, { almanac }),
      );

      expect(recording.calls).toHaveLength(0);
    });
  });

  describe(drawBodies, () => {
    it("draws a disc with a dark rim and its label beside it", () => {
      const recording = createRecordingContext();

      drawBodies(
        createSkyfieldPen(recording.context),
        createSkyfieldScene({}, { bodies: [mars] }),
      );

      const [label] = recording.named("fillText");

      expect(recording.named("arc")[0]?.args.slice(0, 3)).toStrictEqual([
        0, 0, 5,
      ]);
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        strokeStyle: "#04060f",
      });
      expect(label?.args.slice(1)).toStrictEqual([10, 4]);
      expect(label?.args[0]).toContain("Mars");
    });

    it("slides the label clear of the shapes about the body", () => {
      const recording = createRecordingContext();
      const almanac = {
        aspects: [],
        bodies: [],
        bodyEvents: new Map([
          [
            "mars",
            [
              {
                eventId: "1",
                kind: "motion" as const,
                name: "s",
                slug: "station",
              },
            ],
          ],
        ]),
        eclipses: [],
        signs: [],
        wheel: [],
      };

      drawBodies(
        createSkyfieldPen(recording.context),
        createSkyfieldScene({}, { almanac, bodies: [mars] }),
      );

      // A station's ring reaches 3.4 radii, and the label starts 2 past it.
      expect(recording.named("fillText")[0]?.args[1]).toBeCloseTo(19);
    });
  });
});
