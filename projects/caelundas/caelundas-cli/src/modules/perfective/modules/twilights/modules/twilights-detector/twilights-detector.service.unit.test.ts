import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { TwilightsBuilderService } from "../twilights-builder/twilights-builder.service";

import { TwilightsDetectorService } from "./twilights-detector.service";

import type { AzimuthElevationEphemeris } from "../../../../../ephemeris/ephemeris.types";

describe(TwilightsDetectorService, () => {
  let service: TwilightsDetectorService;
  let ephemerisService: EphemerisService;

  const testingModuleOptions = {
    mocks: [EphemerisService],
    providers: [TwilightsBuilderService],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      TwilightsDetectorService,
      testingModuleOptions,
    );

    service = instance;
    ephemerisService = await module.resolve(EphemerisService);

    vi.mocked(
      ephemerisService.getAzimuthElevationFromEphemeris,
    ).mockImplementation(
      (
        azimuthElevationEphemeris: AzimuthElevationEphemeris,
        minuteIsoString: string,
      ) => azimuthElevationEphemeris[minuteIsoString]?.elevation ?? 0,
    );
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      TwilightsDetectorService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(TwilightsDetectorService);
  });

  describe("elevation extraction", () => {
    it("reads current and previous elevations", () => {
      const minute = moment.utc("2024-03-21T06:00:00.000Z");
      const previousMinute = minute.clone().subtract(1, "minute");
      const ephemeris: AzimuthElevationEphemeris = {
        [minute.toISOString()]: {
          azimuth: 86,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: -5.9,
          semidiameter: 0.27,
          trueElevation: -5.9,
        },
        [previousMinute.toISOString()]: {
          azimuth: 85,
          eclipticLatitude: 0,
          eclipticLongitude: 0,
          elevation: -6.1,
          semidiameter: 0.27,
          trueElevation: -6.1,
        },
      };

      const result = service.getSunElevations(ephemeris, minute);

      expect(result.currentElevation).toBe(-5.9);
      expect(result.previousElevation).toBe(-6.1);
    });
  });

  describe("transition events", () => {
    const minute = moment.utc("2024-03-21T06:00:00.000Z");
    const summaries = (
      previousElevation: number,
      currentElevation: number,
    ): string[] =>
      service
        .buildTwilightTransitionEvents(
          { currentElevation, previousElevation },
          minute,
        )
        .map((event) => event.summary);

    it.each([
      ["🌠 Astronomical Dawn", "🌌 Astronomical Dusk", -18],
      ["🌅 Nautical Dawn", "🌉 Nautical Dusk", -12],
      ["🌄 Civil Dawn", "🌇 Civil Dusk", -6],
    ])(
      "builds %s rising and %s sinking through %d degrees",
      (dawn, dusk, threshold) => {
        expect(summaries(threshold - 0.1, threshold + 0.1)).toStrictEqual([
          dawn,
        ]);
        expect(summaries(threshold + 0.1, threshold - 0.1)).toStrictEqual([
          dusk,
        ]);
      },
    );

    it("builds every dawn, or every dusk, in order when the Sun crosses all thresholds", () => {
      expect(summaries(-19, -5)).toStrictEqual([
        "🌠 Astronomical Dawn",
        "🌅 Nautical Dawn",
        "🌄 Civil Dawn",
      ]);
      expect(summaries(-5, -19)).toStrictEqual([
        "🌇 Civil Dusk",
        "🌉 Nautical Dusk",
        "🌌 Astronomical Dusk",
      ]);
    });

    it("returns no events when no threshold is crossed", () => {
      expect(summaries(44, 45)).toStrictEqual([]);
    });
  });
});
