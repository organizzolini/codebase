import { describe, expect, it } from "vitest";

import { resolveSkyfieldOutline } from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import {
  formatApsisShape,
  formatHeliosShape,
  formatLunarPhaseShape,
  formatMotionShape,
  formatOutlineShape,
} from "./skyfield-body-shapes.utilities";

import type { SkyfieldBodyEventDetail } from "../../../../hooks/use-skyfield/skyfield.types";

function makeDetail(
  kind: SkyfieldBodyEventDetail["kind"],
  slug: string,
): SkyfieldBodyEventDetail {
  return { eventId: `event-${slug}`, kind, name: slug, slug };
}

function makeOutline(...details: readonly SkyfieldBodyEventDetail[]): string {
  return formatOutlineShape(5, resolveSkyfieldOutline(details));
}

describe("skyfield-body-shapes.utilities", () => {
  it("formats helios, apsis, lunar phase, and motion SVG shapes", () => {
    expect(formatHeliosShape(6, "perihelion")).toContain(
      'data-helios="perihelion"',
    );
    expect(formatApsisShape(5, "perigee")).toContain(
      'data-lunar-apsis="perigee"',
    );
    expect(formatLunarPhaseShape(5, "full", 180)).toContain(
      'data-lunar-illumination="100%"',
    );
    expect(formatMotionShape(4, "retrograde")).toContain(
      'data-motion-direction="counterclockwise"',
    );
  });

  it("gives each dignity its own color, on a circle when there is no phase", () => {
    const outlines = [
      "detriment",
      "fall",
      "peregrine",
      "exaltation",
      "domicile",
    ].map((slug) => makeOutline(makeDetail("dignity", slug)));
    const colors = outlines.map(
      (outline) => / stroke="(?<color>[^"]+)"/u.exec(outline)?.[1],
    );

    expect(outlines.every((outline) => outline.startsWith("<circle"))).toBe(
      true,
    );
    expect(colors).toStrictEqual([
      "#ef4444",
      "#fb923c",
      "#fde047",
      "#4ade80",
      "#60a5fa",
    ]);
  });

  it.each([
    ["conjunction_inferior-conjunction", 3],
    ["rise-and-set_evening-rise", 4],
    ["widening_morning-widening", 5],
    ["elongation_eastern-elongation", 6],
    ["opposition_solar-opposition", 6],
    ["brightest_western-brightest", 7],
    ["closing_evening-closing", 8],
  ])("draws %s with %i sides", (slug, sides) => {
    const points = / points="(?<points>[^"]+)"/u.exec(
      makeOutline(makeDetail("synodic", slug)),
    )?.[1];

    expect(points?.split(" ")).toHaveLength(sides);
  });

  it("carries dignity and phase on one outline", () => {
    const outline = makeOutline(
      makeDetail("synodic", "brightest_eastern-brightest"),
      makeDetail("dignity", "domicile"),
    );

    expect(outline).toMatch(/^<polygon [^>]+>$/u);
    expect(outline).toContain('data-dignity="domicile"');
    expect(outline).toContain('data-synodic="brightest"');
    expect(outline).toContain('stroke="#60a5fa"');
  });

  it("draws the momentary phase over the span it falls in", () => {
    expect(
      makeOutline(
        makeDetail("synodic", "visibility_evening-visibility"),
        makeDetail("synodic", "closing_evening-closing"),
        makeDetail("synodic", "brightest_eastern-brightest"),
      ),
    ).toContain('data-synodic="brightest"');
  });

  it("draws nothing for a cycle marker, a visibility span, or another kind of event", () => {
    expect(
      makeOutline(
        makeDetail("synodic", "venusian"),
        makeDetail("synodic", "visibility_evening-visibility"),
        makeDetail("motion", "retrograde"),
      ),
    ).toBe("");
  });
});
