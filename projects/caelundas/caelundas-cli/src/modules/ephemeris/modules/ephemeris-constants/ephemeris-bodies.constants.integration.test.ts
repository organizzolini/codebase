import { Test } from "@nestjs/testing";
import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { EphemerisModule } from "../../ephemeris.module";
import { EphemerisService } from "../../ephemeris.service";

import {
  maximumSpeedByBody,
  maximumSpeedFromSunByBody,
  UNBOUNDED_SPEED_DEGREES_PER_DAY,
} from "./ephemeris-bodies.constants";
import { bodies } from "./symbol-ephemeris.constants";

import type { Body } from "../../ephemeris.types";

/** Windows spread over the 1800 to 2399 range, each sampled a day at a time. */
const WINDOW_STARTS = ["1810-03-01", "1990-03-01", "2395-03-01"] as const;
const WINDOW_DAYS = 300;

/** The bodies whose bound lets a search leap. */
const LEAPING_BODIES = bodies.filter(
  (body) => maximumSpeedByBody[body] < UNBOUNDED_SPEED_DEGREES_PER_DAY,
);

describe("maximumSpeedByBody against the real ephemeris", () => {
  let ephemerisService: EphemerisService;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [EphemerisModule],
    }).compile();

    ephemerisService = module.get(EphemerisService);
  });

  const longitudeAt = (body: Body, minute: moment.Moment): number =>
    ephemerisService.getCoordinateFromEphemeris(
      EphemerisService.getBodyEphemeris(
        ephemerisService.getCoordinateEphemerisByBody({
          bodies: [body],
          end: minute,
          start: minute,
          timezone: "UTC",
        }),
        body,
      ),
      minute.toISOString(),
      "longitude",
    );

  it("allows most bodies to leap", () => {
    expect(LEAPING_BODIES.length).toBeGreaterThan(50);
  });

  // One test per body, so the time limit covers one body's search, not all of them.
  it.each(LEAPING_BODIES)(
    "bounds %s by the fastest daily longitude change it makes",
    (body) => {
      let fastest = 0;

      for (const windowStart of WINDOW_STARTS) {
        let previous = longitudeAt(body, moment.utc(windowStart));

        for (let day = 1; day <= WINDOW_DAYS; day += 1) {
          const longitude = longitudeAt(
            body,
            moment.utc(windowStart).add(day, "days"),
          );
          const change = Math.abs(((longitude - previous + 540) % 360) - 180);

          fastest = Math.max(fastest, change);
          previous = longitude;
        }
      }

      expect(fastest).toBeLessThanOrEqual(maximumSpeedByBody[body]);
    },
  );

  it("lets the bodies past Neptune and the Earth's apsides leap far", () => {
    const transNeptunianBodies: Body[] = [
      "eris",
      "gonggong",
      "haumea",
      "ixion",
      "makemake",
      "orcus",
      "quaoar",
      "sedna",
      "typhon",
    ];

    expect(
      transNeptunianBodies.filter((body) => maximumSpeedByBody[body] > 0.1),
    ).toStrictEqual([]);
    expect(maximumSpeedByBody["earth aphelion"]).toBeLessThanOrEqual(0.02);
    expect(maximumSpeedByBody["earth perihelion"]).toBeLessThanOrEqual(0.02);
  });

  it("bounds each inner planet's empty focus against the Sun by its fastest daily drift", () => {
    const exceeded: string[] = [];

    for (const [body, bound = 0] of Object.entries(
      maximumSpeedFromSunByBody,
    ) as [Body, number][]) {
      let fastest = 0;
      for (const windowStart of WINDOW_STARTS) {
        const offsetAt = (day: number): number => {
          const minute = moment.utc(windowStart).add(day, "days");
          return longitudeAt(body, minute) - longitudeAt("sun", minute);
        };
        let previous = offsetAt(0);
        for (let day = 1; day <= WINDOW_DAYS; day += 1) {
          const offset = offsetAt(day);
          fastest = Math.max(
            fastest,
            Math.abs(((offset - previous + 540) % 360) - 180),
          );
          previous = offset;
        }
      }
      if (fastest > bound) {
        exceeded.push(`${body}: ${fastest.toFixed(4)} > ${String(bound)}`);
      }
    }

    expect(exceeded).toStrictEqual([]);
  });

  it("lets only Pluto's empty focus leap, the one that keeps far from the Earth", () => {
    const leaping = bodies.filter(
      (name) =>
        name.endsWith("empty focus") &&
        maximumSpeedByBody[name] < UNBOUNDED_SPEED_DEGREES_PER_DAY,
    );

    expect(leaping).toStrictEqual(["pluto empty focus"]);
  });
});
