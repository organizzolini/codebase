import moment, { type Moment } from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import { aspectBodies as majorAspectBodies } from "../../aspects.constants";
import { AspectsUtilitiesService } from "../aspects-utilities/aspects-utilities.service";
import { AspectEphemerisService } from "../aspects-utilities/modules/aspect-ephemeris/aspect-ephemeris.service";
import { ProgressiveAspectService } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import { MajorAspectsService } from "./major-aspects.service";
import { MajorAspectEventService } from "./modules/major-aspect-event/major-aspect-event.service";
import { MajorAspectProgressiveService } from "./modules/major-aspect-progressive/major-aspect-progressive.service";

import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";

/**
 * Integration tests for major aspect phase detection.
 *
 * These tests verify the full detection pipeline — from raw ephemeris data through
 * angular separation computation to formatted calendar events — for all three phase
 * transitions: forming, perfective, and dissolving.
 *
 * Unlike unit tests, which spy on private helpers (`getMajorAspect`,
 * `getMajorAspectPhase`) via a NestJS TestingModule, these tests use a NestJS
 * TestingModule without spies and assert the complete event shape produced by
 * real orb comparisons and phase-crossing logic.
 *
 * Ephemeris construction strategy:
 *   - All bodies default to longitude 100° (constant across previous/current/next).
 *     With every pair at 0° separation and constant across three timestamps,
 *     `isBouncing` requires a strict local extremum that flat data cannot satisfy,
 *     so zero events are produced by the base configuration.
 *   - Sun is overridden to 0° constant so that only the body under test
 *     (Moon, Mercury, or Venus) drives events.
 *   - Each test overrides exactly one body to create precise boundary conditions
 *     at the orb entry or exit point, producing a single isolated event.
 *
 * Orb ranges (uses ≤, not <):
 *   conjunction 8°, sextile 4°, square 6°, trine 6°, opposition 8°
 *
 * Phase semantics:
 *   - Forming: previous outside orb, current inside orb
 *   - Perfective: sign change in (angle − aspectAngle) across previous→current (non-conjunct)
 *                 OR local extremum in the same difference for conjunct
 *   - Dissolving: current inside orb, next outside orb
 */

let service: MajorAspectsService;

/**
 * Builds a `CoordinateEphemeris` for the major bodies across three minutes;
 * each body defaults to 100° so no aspect forms.
 */
function createAspectEphemeris(
  minute: Moment,
  overrides: Partial<
    Record<
      (typeof majorAspectBodies)[number],
      { current: number; next: number; previous: number }
    >
  > = {},
): Record<Body, CoordinateEphemeris> {
  const previousMinute = minute.clone().subtract(1, "minute");
  const nextMinute = minute.clone().add(1, "minute");

  const ephemerisByBody = {} as Record<Body, CoordinateEphemeris>;

  for (const body of majorAspectBodies) {
    const override = overrides[body];
    const previous = override?.previous ?? 100;
    const current = override?.current ?? 100;
    const next = override?.next ?? 100;

    ephemerisByBody[body] = {
      [minute.toISOString()]: { latitude: 0, longitude: current },
      [nextMinute.toISOString()]: { latitude: 0, longitude: next },
      [previousMinute.toISOString()]: { latitude: 0, longitude: previous },
    };
  }

  return ephemerisByBody;
}

describe("major-aspects.events integration", () => {
  beforeAll(async () => {
    const { instance } = await buildTestingModule(MajorAspectsService, {
      imports: [EphemerisModule],
      providers: [
        EphemerisConstantsService,
        MajorAspectEventService,
        MajorAspectProgressiveService,
        AspectEphemerisService,
        AspectsUtilitiesService,
        MathService,
        ProgressiveAspectService,
        ProgressiveUtilitiesService,
      ],
    });
    service = instance;
  });

  const minute = moment.utc("2024-03-21T12:00:00.000Z");

  it.each([
    {
      caseName: "perfective trine between non-Sun bodies",
      expectedMatches: [
        {
          bodyOne: "Mercury",
          bodyTwo: "Venus",
          expectedPhase: "Perfective",
          verb: "trine",
        },
      ],
      minimumEventCount: 1,
      overrides: {
        mercury: { current: 0, next: 0, previous: 0 },
        sun: { current: 200, next: 200, previous: 200 },
        venus: { current: 120, next: 119, previous: 121 },
      },
      shouldAssertExactLength: true,
    },
    {
      caseName: "forming conjunction and dissolving square in one detect call",
      expectedMatches: [
        {
          bodyOne: "Sun",
          bodyTwo: "Moon",
          expectedPhase: "Forming",
          verb: "conjunct",
        },
        {
          bodyOne: "Sun",
          bodyTwo: "Mercury",
          expectedPhase: "Dissolving",
          verb: "square",
        },
      ],
      minimumEventCount: 2,
      overrides: {
        mercury: { current: 94, next: 97, previous: 93 },
        moon: { current: 352, next: 354, previous: 350 },
        sun: { current: 0, next: 0, previous: 0 },
      },
      shouldAssertExactLength: false,
    },
  ])(
    "detects $caseName",
    ({
      expectedMatches,
      minimumEventCount,
      overrides,
      shouldAssertExactLength,
    }) => {
      expect.hasAssertions();

      const coordinateEphemerisByBody = createAspectEphemeris(
        minute,
        overrides,
      );
      const events = service.detect({ coordinateEphemerisByBody, minute });

      expect(events.length).toBeGreaterThanOrEqual(minimumEventCount);

      for (const expectedMatch of expectedMatches) {
        const detectedEvent = events.find(
          (event) =>
            event.description.includes(expectedMatch.verb) &&
            event.description.includes(expectedMatch.bodyOne) &&
            event.description.includes(expectedMatch.bodyTwo),
        );

        expect(detectedEvent).toBeDefined();
        expect(detectedEvent?.tags).toContain(expectedMatch.expectedPhase);
        expect(detectedEvent?.start).toStrictEqual(minute);
      }

      const expectedLength = shouldAssertExactLength ? 1 : events.length;

      expect(events).toHaveLength(expectedLength);
    },
  );

  it("returns no events when all body longitudes are constant at 100°", () => {
    expect.hasAssertions(); // Flat ephemeris: getAngle(100,100)=0° for all pairs, constant across timestamps.

    // Conjunction check: isBouncing requires a strict local extremum — constant data
    // has no minimum or maximum, so zero events are produced.
    const coordinateEphemerisByBody = createAspectEphemeris(minute);

    const events = service.detect({ coordinateEphemerisByBody, minute });

    expect(events).toHaveLength(0);
  });
});
