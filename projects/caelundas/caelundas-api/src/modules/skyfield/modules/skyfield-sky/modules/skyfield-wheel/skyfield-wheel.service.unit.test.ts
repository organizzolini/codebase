import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldLinesService } from "../../../skyfield-catalog/modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldEclipticService } from "../skyfield-ecliptic/skyfield-ecliptic.service";

import { SkyfieldWheelService } from "./skyfield-wheel.service";

const providers = [SkyfieldEclipticService, SkyfieldLinesService];

describe(SkyfieldWheelService, () => {
  let service: SkyfieldWheelService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldWheelService, {
      providers,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldWheelService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldWheelService);
  });

  it("places nothing that is not asked for", () => {
    expect(service.build(new Set(["unknown"]), false)).toStrictEqual({
      activeSeasonArc: undefined,
      hexadecans: [],
      seasonLabels: [],
      solarApsides: [],
      wheelDivisions: [],
    });
  });

  it("places everything but the hexadecans and a season for all", () => {
    const wheel = service.build(new Set(["all"]), false);

    expect(wheel.activeSeasonArc).toBeUndefined();
    expect(wheel.hexadecans).toStrictEqual([]);
    expect(wheel.seasonLabels.map(({ name }) => name)).toStrictEqual([
      "Spring",
      "Summer",
      "Autumn",
      "Winter",
    ]);
    expect(wheel.solarApsides.map(({ slug }) => slug)).toStrictEqual([
      "perihelion",
      "aphelion",
    ]);
    expect(wheel.wheelDivisions).toHaveLength(8);
    expect(wheel.wheelDivisions[0]).toMatchObject({
      color: "#4ade80",
      kind: "quarter",
      name: "Vernal Equinox",
      slug: "spring",
    });
  });

  it("marks the active season, with the quarters that bound it", () => {
    const { activeSeasonArc, seasonLabels, wheelDivisions } = service.build(
      new Set(["intervals", "summer"]),
      false,
    );

    expect(activeSeasonArc?.color).toBe("#fbbf24");
    // A quarter turn, less than a degree a step.
    expect(activeSeasonArc?.points.length).toBeGreaterThan(90);
    expect(
      seasonLabels.filter(({ isActive }) => isActive).map(({ slug }) => slug),
    ).toStrictEqual(["summer"]);
    expect(wheelDivisions.map(({ kind }) => kind)).toStrictEqual([
      "quarter",
      "quarter",
      "quarter",
      "quarter",
    ]);
  });

  it("ticks the hexadecans midway between the eight divisions", () => {
    const { hexadecans } = service.build(new Set(["hexadecans"]), false);

    expect(hexadecans).toHaveLength(8);
    expect(hexadecans.every((points) => points.length > 12)).toBe(true);
  });

  it("cuts pie divisions across the whole sky", () => {
    const parts = new Set(["eighths"]);
    const [tick] = service.build(parts, false).wheelDivisions;
    const [pie] = service.build(parts, true).wheelDivisions;

    expect(pie?.points.length).toBeGreaterThan(tick?.points.length ?? 0);
  });
});
