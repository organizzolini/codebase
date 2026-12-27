import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { ELONGATION_PLANETS } from "../../phases.constants";
import { PhaseCalculationService } from "../phase-calculation/phase-calculation.service";

import { InnerPlanetPhaseService } from "./inner-planet-phase.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { InnerPlanet } from "../../phases.types";
import type { createMock } from "@golevelup/ts-vitest";

/** The checks of the calculation service, in the order their phases come in. */
const MORNING_CHECKS = [
  ["isWestwardConjunction", "Inferior Conjunction"],
  ["isMorningRise", "Morning Rise"],
  ["isWesternBrightest", "Western Brightest"],
  ["isWesternElongation", "Western Elongation"],
  ["isMorningSet", "Morning Set"],
] as const;
const EVENING_CHECKS = [
  ["isEastwardConjunction", "Superior Conjunction"],
  ["isEveningRise", "Evening Rise"],
  ["isEasternElongation", "Eastern Elongation"],
  ["isEasternBrightest", "Eastern Brightest"],
  ["isEveningSet", "Evening Set"],
] as const;
const CHECKS = [...MORNING_CHECKS, ...EVENING_CHECKS];

const minute = moment.utc("2026-01-15T06:00:00.000Z");

describe(InnerPlanetPhaseService, () => {
  let service: InnerPlanetPhaseService;
  let calculation: ReturnType<typeof createMock<PhaseCalculationService>>;

  const testingModuleOptions = {
    mocks: [PhaseCalculationService],
    providers: [ProgressiveUtilitiesService],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      InnerPlanetPhaseService,
      testingModuleOptions,
    );

    service = instance;
    calculation = await module.resolve(PhaseCalculationService);
    calculation.filterByTag.mockImplementation((events, tag) =>
      events.filter((event) => event.tags.includes(tag)),
    );
  });

  beforeEach(() => {
    for (const [check] of CHECKS) {
      vi.mocked(calculation[check]).mockReturnValue(false);
    }
  });

  const phasesOf = (planet: InnerPlanet): DetectedCalendarEvent[] =>
    service.getInnerPlanetPhaseEvents({
      illuminationEphemeris: {},
      minute,
      planet,
      planetCoordinateEphemeris: {},
      sunCoordinateEphemeris: {},
    });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      InnerPlanetPhaseService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(InnerPlanetPhaseService);
  });

  describe.each(ELONGATION_PLANETS)("for $name", (planet) => {
    const { marker, name, symbol } = planet;

    it("builds the event of a phase", () => {
      calculation.isMorningRise.mockReturnValue(true);

      expect(phasesOf(planet)).toStrictEqual([
        {
          description: `${name} Morning Rise`,
          end: minute,
          start: minute,
          summary: `${symbol}🌄↥ ${name} Morning Rise`,
          tags: [
            "Astronomy",
            "Astrology",
            "Planetary Phase",
            marker,
            "Morning Rise",
          ],
        },
      ]);
    });

    it.each([
      { checks: CHECKS, name: "every phase" },
      { checks: MORNING_CHECKS, name: "the morning phases" },
      { checks: EVENING_CHECKS, name: "the evening phases" },
      ...CHECKS.map((check) => ({ checks: [check], name: check[1] })),
      { checks: [], name: "nothing" },
    ])("detects $name when only their checks hold", ({ checks }) => {
      for (const [check] of checks) {
        vi.mocked(calculation[check]).mockReturnValue(true);
      }

      expect(phasesOf(planet).map(({ tags }) => tags.at(-1))).toStrictEqual(
        checks.map(([, phase]) => phase),
      );
    });

    it.each([
      ["Evening", "🌇"],
      ["Morning", "🌄"],
    ])("spans its %s visibility from rise to set", (side, sideSymbol) => {
      const boundary = (tag: string, iso: string): DetectedCalendarEvent => ({
        description: `${name} ${tag}`,
        end: moment.utc(iso),
        start: moment.utc(iso),
        summary: `${name} ${tag}`,
        tags: ["Planetary Phase", marker, tag],
      });
      const rise = boundary(`${side} Rise`, "2026-01-01T00:00:00.000Z");
      const set = boundary(`${side} Set`, "2026-02-01T00:00:00.000Z");

      expect(service.detectProgressive([rise, set])).toStrictEqual([
        {
          description: `${name} ${side} Star (${side} Visibility)`,
          end: set.start,
          start: rise.start,
          summary: `${symbol}${sideSymbol} ${name} ${side} Star`,
          tags: [
            "Astronomy",
            "Astrology",
            "Planetary Phase",
            marker,
            `${side} Visibility`,
          ],
        },
      ]);
    });
  });

  it("never pairs one planet's rise with the other's set", () => {
    const boundary = (marker: string, tag: string): DetectedCalendarEvent => ({
      description: tag,
      end: minute,
      start: minute,
      summary: tag,
      tags: ["Planetary Phase", marker, tag],
    });

    expect(
      service.detectProgressive([
        boundary("Venusian", "Morning Rise"),
        boundary("Mercurian", "Morning Set"),
      ]),
    ).toStrictEqual([]);
  });
});
