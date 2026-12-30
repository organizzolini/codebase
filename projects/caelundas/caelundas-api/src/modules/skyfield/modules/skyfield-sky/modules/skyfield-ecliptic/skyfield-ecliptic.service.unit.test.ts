import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OBLIQUITY_DEGREES } from "../../../../skyfield.constants";
import { SkyfieldLinesService } from "../../../skyfield-catalog/modules/skyfield-lines/skyfield-lines.service";

import { SkyfieldEclipticService } from "./skyfield-ecliptic.service";

const PROVIDERS = [SkyfieldLinesService];

describe(SkyfieldEclipticService, () => {
  let service: SkyfieldEclipticService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldEclipticService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldEclipticService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SkyfieldEclipticService);
  });

  it.each([
    ["the March equinox on the equator at 0 hours", 0, 0, [0, 0]],
    ["the June solstice north at 6 hours", 90, 0, [6, OBLIQUITY_DEGREES]],
    ["the September equinox at 12 hours", 180, 0, [12, 0]],
    [
      "the December solstice south at 18 hours",
      270,
      0,
      [18, -OBLIQUITY_DEGREES],
    ],
    ["the ecliptic pole", 0, 90, [18, 90 - OBLIQUITY_DEGREES]],
  ])("places %s", (_, longitude, latitude, point) => {
    expect(service.toPoint(longitude, latitude)).toStrictEqual(point);
  });

  it("closes the ecliptic, which never leaves the obliquity", () => {
    const { ecliptic } = service.build(new Set(), false);

    // A whole turn, less than a degree a step.
    expect(ecliptic.length).toBeGreaterThan(360);
    expect(ecliptic.at(-1)).toStrictEqual(ecliptic[0]);
    expect(
      Math.max(...ecliptic.map(([, degrees = 90]) => Math.abs(degrees))),
    ).toBeLessThanOrEqual(OBLIQUITY_DEGREES);
  });

  it("gives neighbors one boundary, and each sign a glyph beside both ends", () => {
    const { signBoundaries, signLabels } = service.build(
      new Set(["aries", "taurus"]),
      false,
    );

    expect(signBoundaries).toHaveLength(3);
    expect(signLabels.map(({ sign }) => sign)).toStrictEqual([
      "aries",
      "aries",
      "taurus",
      "taurus",
    ]);
    expect(signLabels[1]?.point).toStrictEqual(service.toPoint(27, -3.5));
  });

  it("cuts pie boundaries across the whole sky", () => {
    const [tick] = service.build(new Set(["all"]), false).signBoundaries;
    const [pie] = service.build(new Set(["all"]), true).signBoundaries;

    expect(tick?.[0]).toStrictEqual(service.toPoint(0, -12));
    expect(pie?.[0]).toStrictEqual(service.toPoint(0, 90));
    expect(pie?.at(-1)).toStrictEqual(service.toPoint(0, -85));
  });

  it.each([
    ["first_decan", 5, 3.5],
    ["second_decan", 15, 3.5],
    ["third_decan", 25, 3.5],
    ["first_half", 7.5, -3.5],
    ["second_half", 22.5, -3.5],
  ])(
    "puts the %s glyph in the middle of its part of each sign",
    (portion, degrees, latitude) => {
      const { signPortionLabels } = service.build(
        new Set(["aries", portion, "taurus"]),
        false,
      );

      expect(signPortionLabels).toStrictEqual([
        { point: service.toPoint(degrees, latitude), portion },
        { point: service.toPoint(30 + degrees, latitude), portion },
      ]);
    },
  );

  it("names no portion when only the ticks are asked for", () => {
    const { signPortionLabels } = service.build(
      new Set(["all", "decans", "halves"]),
      false,
    );

    expect(signPortionLabels).toStrictEqual([]);
  });

  it("ticks a named portion's kind within the signs shown alone", () => {
    const { signSubdivisions } = service.build(
      new Set(["first_half", "taurus", "third_decan"]),
      false,
    );

    expect(signSubdivisions.map(([start]) => start)).toStrictEqual(
      [40, 45, 50].map((longitude) => service.toPoint(longitude, -4.5)),
    );
  });

  it.each([
    [["decans"], 24],
    [["halves"], 12],
    [["decans", "halves"], 36],
    [["all"], 0],
  ])("ticks %j between the signs", (signs, count) => {
    expect(service.build(new Set(signs), false).signSubdivisions).toHaveLength(
      count,
    );
  });
});
