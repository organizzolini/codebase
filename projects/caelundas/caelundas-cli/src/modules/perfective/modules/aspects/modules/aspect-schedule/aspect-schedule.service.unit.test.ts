import moment from "moment-timezone";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { maximumSpeedByBody } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { aspectBodies } from "../../aspects.constants";
import { AspectsUtilitiesService } from "../aspects-utilities/aspects-utilities.service";

import { ASPECT_BOUNDARY_ANGLES } from "./aspect-schedule.constants";
import { AspectScheduleService } from "./aspect-schedule.service";

import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";

const start = moment.utc("2026-03-21T00:00:00.000Z");
const minuteAt = (offset: number): moment.Moment =>
  start.clone().add(offset, "minutes");

/** Every minute of three hours, with the body moving at a steady speed. */
const moving = (
  longitude: number,
  degreesPerDay: number,
): CoordinateEphemeris =>
  Object.fromEntries(
    Array.from({ length: 181 }, (_value, offset) => [
      minuteAt(offset).toISOString(),
      { latitude: 0, longitude: longitude + (degreesPerDay * offset) / 1440 },
    ]),
  );

const still = moving(100, 0);

/** Every aspect body standing still at 100°, but for those given. */
const sky = (
  bodies: Partial<Record<Body, CoordinateEphemeris>>,
): Partial<Record<Body, CoordinateEphemeris>> => ({
  ...Object.fromEntries(aspectBodies.map((body) => [body, still])),
  ...bodies,
});

describe(AspectScheduleService, () => {
  const testingModuleOptions = {
    imports: [
      BoundarySearchModule,
      EphemerisConstantsModule,
      EphemerisModule,
      MathModule,
    ],
  };
  let service: AspectScheduleService;

  beforeEach(async () => {
    const { instance } = await buildTestingModule(
      AspectScheduleService,
      testingModuleOptions,
    );

    service = instance;
  });

  const isMoonDue = (
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>,
    offset: number,
  ): boolean =>
    service
      .listDuePairs({ coordinateEphemerisByBody, minute: minuteAt(offset) })
      .some(([body1, body2]) => body1 === "sun" && body2 === "moon");

  /** The minutes at which the Sun and Moon are checked. */
  const dueMinutes = (moon: CoordinateEphemeris): number[] => {
    const ephemeris = sky({ moon, sun: moving(0, 0) });

    return Array.from({ length: 181 }, (_value, offset) => offset).filter(
      (offset) => isMoonDue(ephemeris, offset),
    );
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AspectScheduleService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(AspectScheduleService);
  });

  it("lists every tracked pair once at the first minute, in the detectors' order", () => {
    const seen: [Body, Body][] = [];
    AspectsUtilitiesService.scanUniqueBodyPairs({
      bodies: aspectBodies,
      getValue: ({ body1, body2 }) => seen.push([body1, body2]),
    });

    expect(
      service.listDuePairs({
        coordinateEphemerisByBody: sky({}),
        minute: start,
      }),
    ).toStrictEqual(seen);
  });

  it("checks a pair on an aspect's angle every minute", () => {
    expect(dueMinutes(moving(90, 0))).toHaveLength(181);
  });

  it("skips the minutes in which a pair cannot reach a boundary", () => {
    const due = dueMinutes(moving(103, 0));

    expect(due[0]).toBe(0);
    expect(due.length).toBeLessThan(10);
  });

  it.each([
    ["forward", 1],
    ["backward", -1],
  ])(
    "checks both sides of a boundary a pair crosses at its top speed, asked %s",
    (_order, direction) => {
      const speed = maximumSpeedByBody.moon + maximumSpeedByBody.sun;
      const boundary = ASPECT_BOUNDARY_ANGLES.find((angle) => angle > 60) ?? 0;
      const ephemeris = sky({
        moon: moving(boundary - 1, speed),
        sun: moving(0, 0),
      });
      const crossing = Math.ceil(1440 / speed);
      const minutes = Array.from({ length: 181 }, (_value, offset) => offset);
      const due = (direction === 1 ? minutes : minutes.toReversed()).filter(
        (offset) => isMoonDue(ephemeris, offset),
      );

      expect(due).toStrictEqual(
        expect.arrayContaining([crossing - 1, crossing]),
      );
      expect(due.length).toBeLessThan(181);
    },
  );

  it("keeps each ephemeris's schedule apart", () => {
    const moon = moving(103, 0);

    expect(dueMinutes(moon)).toStrictEqual(dueMinutes(moon));
  });

  it("throws when a body's position is missing at the minute", () => {
    expect(() =>
      service.listDuePairs({
        coordinateEphemerisByBody: sky({ sun: {} }),
        minute: start,
      }),
    ).toThrow("Missing longitude");
  });
});
