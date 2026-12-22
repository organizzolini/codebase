import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import { SkyfieldAlmanacService } from "./skyfield-almanac.service";

import type { SkyGeometry } from "../../../../skyfield.types";

const GEOMETRY: SkyGeometry = {
  fieldOfView: { clamped: false, degrees: 90, limitDegrees: 90 },
  innerRadius: 0,
  outerRadius: 900,
  poleX: 500,
  poleY: 400,
  scale: 600,
};

describe(SkyfieldAlmanacService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldAlmanacService, {
      providers: [SkyfieldProjectionService],
    });

    expect(instance).toBeInstanceOf(SkyfieldAlmanacService);
  });

  it("renders Wheel of the Year pie boundaries, Helios markers, and sign subdivisions", async () => {
    const { instance } = await buildTestingModule(SkyfieldAlmanacService, {
      providers: [SkyfieldProjectionService],
    });
    const wheel = instance.formatWheelOfTheYear(
      GEOMETRY,
      {
        activeSeason: "summer",
        eighths: true,
        helios: true,
        hexadecans: true,
        intervals: true,
        quarters: true,
      },
      true,
    );
    const subdivisions = instance.formatSignSubdivisions(GEOMETRY, {
      decans: true,
      halves: true,
    });

    expect(wheel).toContain('data-layer="wheel-of-the-year"');
    expect(wheel).toContain("Summer Solstice");
    expect(wheel).toContain("Beltane");
    expect(wheel).toContain('data-wheel-season="summer"');
    expect(wheel).toContain("SUMMER");
    expect(wheel).toContain("Perihelion");

    // The narrow GEOMETRY ring hides aphelion, so check both markers on a ring that shows them.
    const apsisWheel = instance.formatWheelOfTheYear(
      { ...GEOMETRY, outerRadius: 100_000 },
      {
        eighths: false,
        helios: true,
        hexadecans: false,
        quarters: false,
      },
      false,
    );
    const perihelionGroup =
      /<g [^>]*data-solar-apsis="perihelion"[^>]*>.*?<\/g>/u.exec(
        apsisWheel,
      )?.[0];
    const aphelionGroup =
      /<g [^>]*data-solar-apsis="aphelion"[^>]*>.*?<\/g>/u.exec(
        apsisWheel,
      )?.[0];

    expect(apsisWheel.match(/data-solar-apsis="perihelion"/gu)).toHaveLength(1);
    expect(apsisWheel.match(/data-solar-apsis="aphelion"/gu)).toHaveLength(1);
    expect(perihelionGroup).toContain("Perihelion");
    expect(perihelionGroup).not.toContain("Aphelion");
    expect(aphelionGroup).toContain("Aphelion");
    expect(aphelionGroup).not.toContain("Perihelion");

    const springSpoke =
      /data-wheel="spring" data-x="([^"]+)" data-y="([^"]+)"/u.exec(wheel);
    const beltaneSpoke =
      /data-wheel="beltane" data-x="([^"]+)" data-y="([^"]+)"/u.exec(wheel);
    const springSeason =
      /data-wheel-season="spring" data-x="([^"]+)" data-y="([^"]+)"/u.exec(
        wheel,
      );

    expect(springSpoke?.slice(1)).not.toStrictEqual(beltaneSpoke?.slice(1));
    expect(springSeason?.slice(1)).not.toStrictEqual(beltaneSpoke?.slice(1));
    expect(subdivisions).toContain('data-layer="sign-subdivisions"');

    expect(
      instance.formatSignSubdivisions(GEOMETRY, {
        decans: false,
        halves: false,
      }),
    ).toBe("");
    expect(
      instance.formatWheelOfTheYear(
        GEOMETRY,
        {
          activeSeason: "unknown",
          eighths: false,
          helios: false,
          hexadecans: false,
          quarters: false,
        },
        false,
      ),
    ).toBe("");

    const tickWheel = instance.formatWheelOfTheYear(
      GEOMETRY,
      {
        activeSeason: "winter",
        eighths: true,
        helios: true,
        hexadecans: false,
        quarters: true,
      },
      false,
    );

    expect(tickWheel).toContain('data-layer="wheel-of-the-year"');

    const tinyRing: SkyGeometry = {
      ...GEOMETRY,
      innerRadius: 5000,
      outerRadius: 5001,
    };

    expect(
      instance.formatWheelOfTheYear(
        tinyRing,
        {
          activeSeason: "summer",
          eighths: false,
          helios: true,
          hexadecans: false,
          intervals: true,
          quarters: true,
        },
        true,
      ),
    ).toBe("");
  });
});
