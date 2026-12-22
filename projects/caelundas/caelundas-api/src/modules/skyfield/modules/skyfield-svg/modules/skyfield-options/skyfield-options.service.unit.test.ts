import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_OPTIONS } from "../../../../skyfield.constants";

import { SkyfieldOptionsService } from "./skyfield-options.service";

describe(SkyfieldOptionsService, () => {
  let service: SkyfieldOptionsService;

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldOptionsService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldOptionsService);

    expect(instance).toBeInstanceOf(SkyfieldOptionsService);
  });

  const required = {
    height: 700,
    latitudeDegrees: 40,
    localSiderealDegrees: 10,
    stars: [],
    width: 1100,
  } as const;

  it("fills every option left out with its default", () => {
    expect.hasAssertions();

    expect(service.withDefaults(required)).toStrictEqual({
      ...DEFAULT_OPTIONS,
      ...required,
      aspects: [],
      bodies: [],
      constellationBoundaries: [],
      constellationSegments: [],
      signs: [],
      signSubdivisions: { decans: false, halves: false },
      wheel: {
        eighths: false,
        helios: false,
        hexadecans: false,
        quarters: false,
      },
    });
  });

  it("keeps every option the caller gives", () => {
    expect.hasAssertions();

    const given = {
      ...required,
      aspects: [],
      backgroundBottomColor: "#111111",
      backgroundTopColor: "#222222",
      bodies: [],
      bottomAltitudeDegrees: 5,
      boundaries: true,
      boundaryColor: "#555555",
      boundaryOpacity: 0.3,
      boundaryWidth: 2,
      constellationBoundaries: [],
      constellationSegments: [],
      debug: true,
      ecliptic: false,
      eclipticColor: "#333333",
      eclipticOpacity: 0.5,
      eclipticWidth: 2,
      faintestMagnitude: 4,
      fullDome: true,
      lineColor: "#444444",
      lineOpacity: 0.6,
      lines: false,
      lineWidth: 3,
      pixelsPerSecond: 9,
      showStars: false,
      signPie: true,
      signs: ["aries"],
      signSubdivisions: { decans: true, halves: false },
      starScale: 2,
      still: true,
      verticalFieldOfViewDegrees: 30,
      wheel: {
        eighths: true,
        helios: false,
        hexadecans: false,
        quarters: true,
      },
    };

    expect(service.withDefaults(given)).toStrictEqual(given);
  });
});
