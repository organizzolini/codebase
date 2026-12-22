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

  it("draws motion as arrows alone, with no disc behind them", () => {
    expect(formatMotionShape(4, "prograde")).not.toContain("<circle");
    expect(formatMotionShape(4, "retrograde")).not.toContain("<circle");
  });

  it.each([4, 4.5, 7])(
    "ends the glow inside the motion arrows of a body of radius %f",
    (radius) => {
      const [glow, prograde, retrograde] = [
        formatOutlineShape(
          radius,
          resolveSkyfieldOutline([makeDetail("dignity", "fall")]),
        ),
        formatMotionShape(radius, "prograde"),
        formatMotionShape(radius, "retrograde"),
      ].map((markup) =>
        Number(/(?:<circle r="| A )(?<r>[\d.]+)/u.exec(markup)?.[1]),
      );

      expect(glow).toBeGreaterThan(radius);
      expect(glow).toBeLessThan(prograde ?? 0);
      expect(glow).toBeLessThan(retrograde ?? 0);
    },
  );

  it("glows in each dignity's own color, with no outline when there is no stage", () => {
    const outlines = [
      "detriment",
      "fall",
      "peregrine",
      "exaltation",
      "domicile",
    ].map((slug) => makeOutline(makeDetail("dignity", slug)));
    const colors = outlines.map(
      (outline) => / stop-color="(?<color>[^"]+)"/u.exec(outline)?.[1],
    );

    expect(outlines.join("")).not.toContain("stroke=");
    expect(colors).toStrictEqual([
      "#c41c38",
      "#eb7500",
      "#fff176",
      "#47d19a",
      "#4c7df0",
    ]);
  });

  it.each([
    ["conjunction_inferior-conjunction", 4],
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

  it("colors the stage's polygon by the dignity, over its glow", () => {
    const outline = makeOutline(
      makeDetail("synodic", "brightest_eastern-brightest"),
      makeDetail("dignity", "domicile"),
    );

    expect(outline).toMatch(
      /^<g data-dignity="domicile".+<polygon data-synodic="brightest"/u,
    );
    expect(outline).toContain('stroke="#4c7df0"');
  });

  it("draws a stage's polygon tighter when no motion arrows are drawn", () => {
    const stage = makeDetail("synodic", "conjunction_inferior-conjunction");
    const [tight, wide] = [
      makeOutline(stage),
      makeOutline(stage, makeDetail("motion", "retrograde")),
    ].map((outline) => Number(/scale\((?<scale>[\d.]+)\)/u.exec(outline)?.[1]));

    expect(tight).toBe(1.5);
    expect(wide).toBe(2);
  });

  it("outlines a stage in the neutral color when no dignity is loaded", () => {
    const outline = makeOutline(
      makeDetail("synodic", "closing_evening-closing"),
    );

    expect(outline).toMatch(/^<polygon /u);
    expect(outline).toContain('stroke="#e2e8f0"');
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
