import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { paintShapes } from "../../../../../../../../../testing/browser/skyfield-scene";

import { useSkyfieldRings } from "./use-skyfield-rings";

import type { RecordingContext } from "../../../../../../../../../testing/browser/recording-context";
import type { SkyfieldBodyEventDetail } from "../../../../../../hooks/use-skyfield/skyfield.types";

const { computeShapesReach, shapeEvent, shapeOutline } = renderHook(() =>
  useSkyfieldRings(),
).result.current;

/** Draws the shapes of some events about a body of radius 10. */
function draw(
  events: readonly SkyfieldBodyEventDetail[],
  phaseDegrees?: number,
): RecordingContext {
  const parts = shapeOutline(10, events);

  for (const each of events) {
    parts.push(...shapeEvent(each, { phaseDegrees, radius: 10 }));
  }

  return paintShapes(
    parts.map((part) => ({ ...part, origin: { x: 100, y: 100 }, scale: 1 })),
  );
}

/** An event of one kind, its id and name unused by any shape. */
function event(
  kind: SkyfieldBodyEventDetail["kind"],
  slug: string,
): SkyfieldBodyEventDetail {
  return { eventId: "1", kind, name: slug, slug };
}

describe(useSkyfieldRings, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldRings());

    expect(result.current).toStrictEqual({
      computeShapesReach: expect.any(Function) as unknown,
      resolveSkyfieldOutline: expect.any(Function) as unknown,
      shapeEvent: expect.any(Function) as unknown,
      shapeOutline: expect.any(Function) as unknown,
    });
  });

  describe(computeShapesReach, () => {
    it("is the widest shape's reach, or nothing", () => {
      expect(computeShapesReach(10, [])).toBe(0);
      expect(computeShapesReach(10, [event("motion", "station")])).toBeCloseTo(
        34,
      );
    });
  });

  describe(shapeEvent, () => {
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
        event("synodic", "solar-opposition"),
      ]);

      expect(recording.named("createRadialGradient")[0]?.args[5]).toBeCloseTo(
        23,
      );
      expect(recording.named("stroke")[0]?.state).toMatchObject({
        lineWidth: 1.4,
        strokeStyle: "#47d19a",
      });
    });

    it("shades a new moon dark when the Moon's angle is unknown", () => {
      const recording = draw([event("lunar_phase", "new-moon")]);

      expect(recording.named("fill")[0]?.state).toMatchObject({
        fillStyle: "#04060f",
      });
    });

    it.each([
      [0, "#04060f"],
      [180, "#fef9c3"],
      [90, "#060916"],
    ])("shades the Moon at %i degrees", (degrees, fill) => {
      const recording = draw([event("lunar_phase", "new-moon")], degrees);

      expect(recording.named("arc")[0]?.args[2]).toBeCloseTo(
        degrees === 180 ? 28 * 1.18 : 28,
      );
      expect(recording.named("fill")[0]?.state).toMatchObject({
        fillStyle: fill,
      });
    });
  });
});
