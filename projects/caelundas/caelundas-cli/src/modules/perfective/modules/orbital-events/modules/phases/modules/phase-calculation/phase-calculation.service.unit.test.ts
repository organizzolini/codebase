import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";

import { PhaseCalculationService } from "./phase-calculation.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

const configureMathServiceMock = (
  mathService: DeepMocked<MathService>,
): void => {
  vi.mocked(mathService.getAngle).mockReturnValue(0);
  vi.mocked(mathService.isMaximum).mockReturnValue(false);
};

describe(PhaseCalculationService, () => {
  let service: PhaseCalculationService;
  let mathService: DeepMocked<MathService>;

  const testingModuleOptions = { mocks: [EphemerisService, MathService] };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      PhaseCalculationService,
      testingModuleOptions,
    );

    service = instance;
    mathService = module.get(MathService);

    configureMathServiceMock(mathService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PhaseCalculationService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(PhaseCalculationService);
  });

  it("detects rise and set threshold crossings", () => {
    mathService.getAngle.mockReturnValueOnce(5).mockReturnValueOnce(7);

    expect(
      service.isRise({
        currentLongitudePlanet: 10,
        currentLongitudeSun: 4,
        previousLongitudePlanet: 9,
        previousLongitudeSun: 4,
      }),
    ).toBe(true);

    mathService.getAngle.mockReturnValueOnce(7).mockReturnValueOnce(5);

    expect(
      service.isSet({
        currentLongitudePlanet: 10,
        currentLongitudeSun: 4,
        previousLongitudePlanet: 9,
        previousLongitudeSun: 4,
      }),
    ).toBe(true);
  });

  it("finds opposition where the planet's gap from the Sun falls through 180°", () => {
    mathService.normalizeDegrees.mockImplementation(
      (degrees) => ((degrees % 360) + 360) % 360,
    );
    const at = (previous: number, current: number): boolean =>
      service.isOpposition({
        currentLongitudePlanet: current,
        currentLongitudeSun: 0,
        previousLongitudePlanet: previous,
        previousLongitudeSun: 0,
      });

    expect(at(180.01, 179.99)).toBe(true);
    expect(at(181, 182)).toBe(false);
    expect(at(179, 178)).toBe(false);
    expect(at(0.01, 359.99)).toBe(false);
    expect(at(359.99, 0.01)).toBe(false);
  });

  it("finds conjunction where the planet crosses the Sun westward or eastward", () => {
    mathService.normalizeDegrees.mockImplementation(
      (degrees) => ((degrees % 360) + 360) % 360,
    );
    const crossing = (previous: number, current: number): string[] => {
      const args = {
        currentLongitudePlanet: current,
        currentLongitudeSun: 0,
        previousLongitudePlanet: previous,
        previousLongitudeSun: 0,
      };
      return [
        ...(service.isWestwardConjunction(args) ? ["westward"] : []),
        ...(service.isEastwardConjunction(args) ? ["eastward"] : []),
      ];
    };

    expect(crossing(0.01, 359.99)).toStrictEqual(["westward"]);
    expect(crossing(0.01, 0)).toStrictEqual(["westward"]);
    expect(crossing(359.99, 0.01)).toStrictEqual(["eastward"]);
    expect(crossing(359.99, 0)).toStrictEqual(["eastward"]);
    expect(crossing(0, 0.01)).toStrictEqual([]);
    expect(crossing(0, 359.99)).toStrictEqual([]);
    expect(crossing(180.01, 179.99)).toStrictEqual([]);
    expect(crossing(179.99, 180.01)).toStrictEqual([]);
    expect(crossing(5, 4)).toStrictEqual([]);
  });

  it("evaluates elongation maxima from previous/current/next angular separations", () => {
    mathService.getAngularSeparation
      .mockReturnValueOnce(11)
      .mockReturnValueOnce(13)
      .mockReturnValueOnce(9);
    mathService.isMaximum.mockReturnValueOnce(true);

    const isElongation = service.isElongation({
      currentLatitudePlanet: 2,
      currentLatitudeSun: 0,
      currentLongitudePlanet: 10,
      currentLongitudeSun: 4,
      nextLatitudePlanet: 3,
      nextLatitudeSun: 0,
      nextLongitudePlanet: 11,
      nextLongitudeSun: 4,
      previousLatitudePlanet: 1,
      previousLatitudeSun: 0,
      previousLongitudePlanet: 9,
      previousLongitudeSun: 4,
    });

    expect(isElongation).toBe(true);
    expect(mathService.getAngularSeparation).toHaveBeenNthCalledWith(
      1,
      [10, 2],
      [4, 0],
    );
    expect(mathService.isMaximum).toHaveBeenCalledWith({
      current: 11,
      next: 13,
      previous: 9,
    });
  });

  it("combines directional and brightness checks", () => {
    const isEasternSpy = vi.spyOn(service, "isEastern").mockReturnValue(true);
    const isBrightestSpy = vi
      .spyOn(service, "isBrightest")
      .mockReturnValue(false);

    expect(
      service.isEasternBrightest({
        currentLatitudePlanet: 0,
        currentLatitudeSun: 0,
        currentLongitudePlanet: 10,
        currentLongitudeSun: 4,
        currentMagnitude: -4,
        currentPhaseAngle: 90,
        nextMagnitudes: [-3],
        previousMagnitudes: [-3],
      }),
    ).toBe(false);

    isEasternSpy.mockRestore();
    isBrightestSpy.mockRestore();
  });

  it("returns true for eastern and western elongation helper combinations", () => {
    const isElongationSpy = vi
      .spyOn(service, "isElongation")
      .mockReturnValue(true);
    const isEasternSpy = vi.spyOn(service, "isEastern").mockReturnValue(true);
    const isWesternSpy = vi.spyOn(service, "isWestern").mockReturnValue(true);

    expect(
      service.isEasternElongation({
        currentLatitudePlanet: 0,
        currentLatitudeSun: 0,
        currentLongitudePlanet: 10,
        currentLongitudeSun: 4,
        nextLatitudePlanet: 0,
        nextLatitudeSun: 0,
        nextLongitudePlanet: 11,
        nextLongitudeSun: 4,
        previousLatitudePlanet: 0,
        previousLatitudeSun: 0,
        previousLongitudePlanet: 9,
        previousLongitudeSun: 4,
      }),
    ).toBe(true);
    expect(
      service.isWesternElongation({
        currentLatitudePlanet: 0,
        currentLatitudeSun: 0,
        currentLongitudePlanet: 2,
        currentLongitudeSun: 4,
        nextLatitudePlanet: 0,
        nextLatitudeSun: 0,
        nextLongitudePlanet: 3,
        nextLongitudeSun: 4,
        previousLatitudePlanet: 0,
        previousLatitudeSun: 0,
        previousLongitudePlanet: 1,
        previousLongitudeSun: 4,
      }),
    ).toBe(true);

    isElongationSpy.mockRestore();
    isEasternSpy.mockRestore();
    isWesternSpy.mockRestore();
  });

  it("identifies brightest samples when the current magnitude is below the surrounding values", () => {
    mathService.getAngularSeparation.mockReturnValue(40);
    const position = {
      currentLatitudePlanet: 0,
      currentLatitudeSun: 0,
      currentLongitudePlanet: 140,
      currentLongitudeSun: 100,
      currentPhaseAngle: 117,
    };

    expect(
      service.isBrightest({
        ...position,
        currentMagnitude: -4.8,
        nextMagnitudes: [-4.7, -4.6],
        previousMagnitudes: [-4.6, -4.7],
      }),
    ).toBe(true);
    expect(
      service.isBrightest({
        ...position,
        currentMagnitude: -4.8,
        nextMagnitudes: [-4.7, -4.6],
        previousMagnitudes: [-4.9, -4.7],
      }),
    ).toBe(false);
  });

  it("refuses a magnitude minimum past the brilliancy phase angle or inside the rise and set threshold", () => {
    const minimum = {
      currentLatitudePlanet: 0,
      currentLatitudeSun: 0,
      currentLongitudePlanet: 140,
      currentLongitudeSun: 100,
      currentMagnitude: -4.8,
      nextMagnitudes: [-4.7],
      previousMagnitudes: [-4.7],
    };

    mathService.getAngularSeparation.mockReturnValue(40);

    expect(service.isBrightest({ ...minimum, currentPhaseAngle: 159.9 })).toBe(
      true,
    );
    expect(service.isBrightest({ ...minimum, currentPhaseAngle: 160 })).toBe(
      false,
    );

    mathService.getAngularSeparation.mockReturnValue(5.9);

    expect(service.isBrightest({ ...minimum, currentPhaseAngle: 90 })).toBe(
      false,
    );

    mathService.getAngularSeparation.mockReturnValue(6);

    expect(service.isBrightest({ ...minimum, currentPhaseAngle: 90 })).toBe(
      true,
    );
  });

  it("formats timezone-aware ISO timestamps", () => {
    const value = service.formatTimeZoneIso(
      moment.utc("2024-03-21T12:00:00.000Z"),
      "America/New_York",
    );

    expect(value).toContain("2024-03-21T08:00:00.000");
  });

  it("filters events by tag membership", () => {
    const result = service.filterByTag(
      [
        {
          description: "match",
          end: moment.utc("2024-03-21T12:00:00.000Z"),
          start: moment.utc("2024-03-21T12:00:00.000Z"),
          summary: "match",
          tags: ["Astronomy", "Target"],
        },
        {
          description: "skip",
          end: moment.utc("2024-03-21T12:00:00.000Z"),
          start: moment.utc("2024-03-21T12:00:00.000Z"),
          summary: "skip",
          tags: ["Astronomy", "Other"],
        },
      ],
      "Target",
    );

    expect(result).toHaveLength(1);
    expect(result[0]?.description).toBe("match");
  });
});
