import { describe, expect, it } from "vitest";

import { createRecordingContext } from "../../../../../../../../../../../testing/browser/recording-context";
import { createSkyfieldPen } from "../../../../../../../../../../../testing/browser/skyfield-scene";

import {
  computeShapesReach,
  drawBodyShapes,
} from "./skyfield-shapes.utilities";

import type { RecordingContext } from "../../../../../../../../../../../testing/browser/recording-context";
import type { SkyfieldBodyEventDetail } from "../../../../../use-skyfield/skyfield.types";

/** Draws the shapes of some events about a body of radius 10. */
function draw(
  events: readonly SkyfieldBodyEventDetail[],
  phaseDegrees?: number,
): RecordingContext {
  const recording = createRecordingContext();

  drawBodyShapes(createSkyfieldPen(recording.context), {
    events,
    phaseDegrees,
    point: { x: 100, y: 100 },
    radius: 10,
  });

  return recording;
}

/** An event of one kind, its id and name unused by any shape. */
function event(
  kind: SkyfieldBodyEventDetail["kind"],
  slug: string,
): SkyfieldBodyEventDetail {
  return { eventId: "1", kind, name: slug, slug };
}

describe("skyfield shapes utilities", () => {
  describe(computeShapesReach, () => {
    it("is the widest shape's reach, or nothing", () => {
      expect(computeShapesReach(10, [])).toBe(0);
      expect(computeShapesReach(10, [event("motion", "station")])).toBeCloseTo(
        34,
      );
    });
  });

  describe(drawBodyShapes, () => {
    it.each([
      ["helios", "perihelion", 31, "#f59e0b", [3, 2]],
      ["helios", "aphelion", 31, "#93c5fd", [5, 3]],
      ["lunar_apsis", "perigee", 28, "#fb923c", [2, 2]],
      ["lunar_apsis", "apogee", 35, "#94a3b8", [4, 3]],
    ] as const)("rings a %s %s", (kind, slug, radius, color, dash) => {
      const recording = draw([event(kind, slug)]);
      const [ring] = recording.named("arc");

      expect(ring?.args[2]).toBeCloseTo(radius);
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        lineDash: dash,
        strokeStyle: color,
      });
    });

    it("gives a station two gold rings", () => {
      const recording = draw([event("motion", "station")]);
      const radii = recording.named("arc").map((call) => call.args[2]);

      expect(radii).toStrictEqual([34, 22]);
    });

    it("gives a moving body two arcs and two arrows", () => {
      const recording = draw([event("motion", "retrograde")]);

      expect(recording.named("arc")).toHaveLength(2);
      expect(recording.named("closePath")).toHaveLength(2);
    });

    it("outlines a synodic stage and glows with a dignity", () => {
      const recording = draw([
        event("dignity", "exaltation"),
        event("synodic", "opposition"),
      ]);

      expect(recording.named("createRadialGradient")[0]?.args[5]).toBeCloseTo(
        23,
      );
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        lineWidth: 1.4,
        strokeStyle: "#47d19a",
      });
    });

    it.each([
      [0, "#04060f"],
      [180, "#fef9c3"],
      [90, "#060916"],
    ])("shades the Moon at %i degrees", (degrees, fill) => {
      const recording = draw([event("lunar_phase", "new")], degrees);

      expect(recording.named("arc")[0]?.args[2]).toBeCloseTo(
        degrees === 180 ? 28 * 1.18 : 28,
      );
      expect(recording.named("fill")[0]?.state).toMatchObject({
        fillStyle: fill,
      });
    });
  });
});
