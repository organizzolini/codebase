import moment from "moment-timezone";
import { calc, constants, utc_to_jd } from "sweph";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { physicalBodies } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "../../../../../ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service";
import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import { AspectEventFormattingService } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { ProgressiveAspectService } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import { DeclinationAspectsService } from "./declination-aspects.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";

const minute = moment.utc("2026-03-10T12:00:00.000Z");

/**
 * Ephemerides for every physical body with no obliquity, so a latitude is its
 * declination; the named bodies move a minute either side of `minute`, and the
 * rest sit apart from each other.
 */
function ephemeridesOf(
  declinations: Partial<Record<Body, [number, number, number]>>,
): Partial<Record<Body, CoordinateEphemeris>> {
  return new Proxy<Partial<Record<Body, CoordinateEphemeris>>>(
    {},
    {
      get: (_target, body: Body) => {
        const index = physicalBodies.indexOf(body);
        // Spread from 10° by 2.5°, so none is within orb of another or of 0.
        const still = 10 + index * 2.5;
        const values = declinations[body] ?? [still, still, still];

        return Object.fromEntries(
          [-1, 0, 1].map((offset, position) => [
            minute.clone().add(offset, "minutes").toISOString(),
            { latitude: values[position] ?? 0, longitude: 0 },
          ]),
        );
      },
    },
  );
}

describe(DeclinationAspectsService, () => {
  let service: DeclinationAspectsService;

  beforeAll(async () => {
    const coordinateService = {
      getTrueObliquity: vi.fn<EphemerisCoordinateService["getTrueObliquity"]>(
        () => 0,
      ),
    };
    const ephemerisService = {
      getCoordinateFromEphemeris: vi.fn<
        EphemerisService["getCoordinateFromEphemeris"]
      >((ephemeris, timestamp, field) => ephemeris[timestamp]?.[field] ?? 0),
    };
    const { instance } = await buildTestingModule(DeclinationAspectsService, {
      providers: [
        AspectEventFormattingService,
        EphemerisConstantsService,
        MathService,
        ProgressiveAspectService,
        ProgressiveUtilitiesService,
        { provide: EphemerisCoordinateService, useValue: coordinateService },
        { provide: EphemerisService, useValue: ephemerisService },
      ],
    });
    service = instance;
  });

  const detect = (
    declinations: Parameters<typeof ephemeridesOf>[0],
  ): DetectedCalendarEvent[] =>
    service.detect({
      coordinateEphemerisByBody: ephemeridesOf(declinations),
      minute,
    });
  const phasesOf = (
    declinations: Parameters<typeof ephemeridesOf>[0],
  ): string[] => detect(declinations).map((event) => event.description);

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DeclinationAspectsService, {
      mocks: [
        AspectEventFormattingService,
        EphemerisConstantsService,
        EphemerisCoordinateService,
        EphemerisService,
        ProgressiveAspectService,
        ProgressiveUtilitiesService,
      ],
      providers: [MathService],
    });

    expect(instance).toBeInstanceOf(DeclinationAspectsService);
  });

  it("forms, perfects and dissolves a parallel on equal declinations", () => {
    const sun: [number, number, number] = [-5, -5, -5];

    expect(phasesOf({ moon: [-6.01, -5.99, -5.98], sun })).toStrictEqual([
      "Sun forming parallel Moon",
    ]);
    expect(phasesOf({ moon: [-5.001, -4.999, -4.998], sun })).toStrictEqual([
      "Sun perfective parallel Moon",
    ]);
    expect(phasesOf({ moon: [-4.02, -4.01, -3.99], sun })).toStrictEqual([
      "Sun dissolving parallel Moon",
    ]);
    expect(phasesOf({ moon: [-4.5, -4.5, -4.5], sun })).toStrictEqual([]);
  });

  it("finds a contraparallel on opposite declinations, with its symbol and tags", () => {
    const events = detect({
      moon: [4.999, 5.001, 5.002],
      sun: [-5, -5, -5],
    });

    expect(events).toStrictEqual([
      {
        description: "Sun perfective contraparallel Moon",
        end: minute,
        start: minute,
        summary: "☀️⋕🌙 Sun contraparallel Moon",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Declination Aspect",
          "Sun",
          "Moon",
          "Contraparallel",
          "Perfective",
        ],
      },
    ]);
  });

  it("judges both kinds independently for a pair near the equator", () => {
    expect(
      phasesOf({ moon: [1.21, 1.19, 1.18], sun: [0.2, 0.2, 0.2] }),
    ).toStrictEqual(["Sun forming parallel Moon"]);
    expect(
      phasesOf({ moon: [1.21, 0.79, 0.78], sun: [0.2, 0.2, 0.2] }),
    ).toStrictEqual([
      "Sun forming parallel Moon",
      "Sun forming contraparallel Moon",
    ]);
  });

  it("pairs forming with dissolving into a span", () => {
    const boundary = (
      phase: "dissolving" | "forming",
      iso: string,
    ): DetectedCalendarEvent =>
      service.buildEvent({
        aspect: "parallel",
        bodies: ["venus", "mars"],
        phase,
        timestamp: moment.utc(iso),
      });

    const spans = service.detectProgressive([
      boundary("forming", "2026-03-01T00:00:00Z"),
      boundary("dissolving", "2026-03-04T00:00:00Z"),
    ]);

    expect(spans).toStrictEqual([
      {
        description: "Venus parallel Mars",
        end: moment.utc("2026-03-04T00:00:00Z"),
        start: moment.utc("2026-03-01T00:00:00Z"),
        summary: "♀️∥♂️ Venus parallel Mars",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Declination Aspect",
          "Mars",
          "Venus",
          "Parallel",
        ],
      },
    ]);
  });

  it("reads a margin of orb left, negative outside it", () => {
    const declinations = new Map<Body, number>([
      ["moon", -4.5],
      ["sun", 5],
    ]);
    const bodies = ["sun", "moon"] as const;

    expect(
      service.getOrbMargin({
        aspect: "contraparallel",
        bodies,
        declinations,
      }),
    ).toBeCloseTo(0.5, 10);
    expect(
      service.getOrbMargin({ aspect: "parallel", bodies, declinations }),
    ).toBeCloseTo(-8.5, 10);
  });

  it("matches the declination Swiss Ephemeris gives the Moon", () => {
    const flags = constants.SEFLG_MOSEPH;
    const julianDay = utc_to_jd(2026, 3, 10, 12, 0, 0, constants.SE_GREG_CAL)
      .data[0];
    const [longitude, latitude] = calc(
      julianDay,
      constants.SE_MOON,
      flags,
    ).data;
    const equatorial = calc(
      julianDay,
      constants.SE_MOON,
      flags | constants.SEFLG_EQUATORIAL,
    ).data;
    const obliquity = calc(julianDay, constants.SE_ECL_NUT, 0).data[0];

    expect(
      new MathService().getDeclination({ latitude, longitude, obliquity }),
    ).toBeCloseTo(equatorial[1], 6);
  });
});
