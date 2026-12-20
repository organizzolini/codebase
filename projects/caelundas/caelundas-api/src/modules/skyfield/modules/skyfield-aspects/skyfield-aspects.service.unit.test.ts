import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldCompoundAspectsService } from "./modules/skyfield-compound-aspects/skyfield-compound-aspects.service";
import { SkyfieldAspectsService } from "./skyfield-aspects.service";

import type { SkyfieldBodyPlacement } from "../../skyfield.types";

function makeBody(
  slug: string,
  eclipticLongitudeDegrees: number,
): SkyfieldBodyPlacement {
  return {
    color: "#ffffff",
    declinationDegrees: 0,
    eclipticLongitudeDegrees,
    glyph: "☉",
    name: slug,
    radius: 5,
    rightAscensionHours: (eclipticLongitudeDegrees / 15) % 24,
    signDegrees: eclipticLongitudeDegrees % 30,
    signName: "Aries",
    slug,
  };
}

const PROVIDERS = [SkyfieldCompoundAspectsService];

describe(SkyfieldAspectsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldAspectsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SkyfieldAspectsService);
  });

  it("detects major, minor, and specialty simple aspects", async () => {
    const { instance } = await buildTestingModule(SkyfieldAspectsService, {
      providers: PROVIDERS,
    });
    const bodies = [
      makeBody("sun", 0),
      makeBody("moon", 72),
      makeBody("mercury", 144),
      makeBody("venus", 36),
    ];

    expect(instance.compute(bodies, [])).toStrictEqual([]);
    expect(instance.compute(bodies.slice(0, 1), ["all"])).toStrictEqual([]);

    const specialty = instance.compute(bodies, ["specialty"]);

    expect(specialty.map((entry) => entry.slug)).toContain("quintile");
    expect(specialty.map((entry) => entry.slug)).toContain("biquintile");
    expect(specialty.map((entry) => entry.slug)).toContain("decile");
  });

  it("detects triple, quadruple, quintuple, sextuple, and stellium compound patterns", async () => {
    const { instance } = await buildTestingModule(SkyfieldAspectsService, {
      providers: PROVIDERS,
    });

    // Grand Trine + Kite
    const kiteBodies = [
      makeBody("sun", 0),
      makeBody("moon", 120),
      makeBody("mercury", 240),
      makeBody("venus", 180),
    ];

    expect(instance.compute(kiteBodies, ["grand_trine"])).toHaveLength(3);
    expect(instance.compute(kiteBodies, ["kite"])).toHaveLength(6);
    expect(instance.compute(kiteBodies, ["kite", "venus_focal"])).toHaveLength(
      6,
    );
    expect(instance.compute(kiteBodies, ["kite", "sun_focal"])).toHaveLength(0);

    // Grand trine with an unrelated 4th body does not form a Kite
    expect(
      instance.compute(
        [...kiteBodies.slice(0, 3), makeBody("mars", 15)],
        ["kite"],
      ),
    ).toHaveLength(0);

    // T-Square & Grand Cross
    const crossBodies = [
      makeBody("sun", 0),
      makeBody("moon", 90),
      makeBody("mercury", 180),
      makeBody("venus", 270),
    ];

    expect(instance.compute(crossBodies, ["t_square"])).toHaveLength(6);
    expect(instance.compute(crossBodies, ["grand_cross"])).toHaveLength(6);

    // Yod
    const yodBodies = [
      makeBody("sun", 0),
      makeBody("moon", 60),
      makeBody("mercury", 210),
    ];

    expect(instance.compute(yodBodies, ["yod"])).toHaveLength(3);

    // Pentagram (5-body quintile star)
    const pentagramBodies = [
      makeBody("sun", 0),
      makeBody("moon", 72),
      makeBody("mercury", 144),
      makeBody("venus", 216),
      makeBody("mars", 288),
    ];

    expect(instance.compute(pentagramBodies, ["pentagram"])).toHaveLength(10);

    // Hexagram (2 disjoint grand trines)
    const hexagramBodies = [
      makeBody("sun", 0),
      makeBody("moon", 60),
      makeBody("mercury", 120),
      makeBody("venus", 180),
      makeBody("mars", 240),
      makeBody("jupiter", 300),
    ];

    expect(instance.compute(hexagramBodies, ["hexagram"])).toHaveLength(6);

    // 3-body stellium
    const stelliumBodies = [
      makeBody("sun", 10),
      makeBody("moon", 12),
      makeBody("mercury", 14),
    ];

    expect(instance.compute(stelliumBodies, ["3_body"])).toHaveLength(3);
    expect(instance.compute(stelliumBodies, ["4_body"])).toHaveLength(0);
    expect(instance.compute(stelliumBodies, ["all"]).length).toBeGreaterThan(0);

    // Focal-body filtering on T-square, standalone focal-body-only filter, and unmatched combinations
    expect(
      instance.compute(crossBodies, ["t_square", "sun_focal"]),
    ).toHaveLength(3);

    const focalOnlyKite = instance.compute(kiteBodies, ["venus_focal"]);

    expect(focalOnlyKite).toHaveLength(6);
    expect(focalOnlyKite[0]?.compoundSlug).toBe("kite");
    expect(instance.compute(crossBodies, ["yod", "pluto_focal"])).toHaveLength(
      0,
    );
  });
});
