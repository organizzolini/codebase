import { NestApplicationContextOptions } from "@nestjs/common/interfaces/nest-application-context-options.interface.js";
import { NestFactory } from "@nestjs/core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { AspectsUtilitiesService } from "../../src/modules/aspects/modules/utilities/aspects-utilities.service";
import { aspectBodies } from "../../src/modules/caelundas/caelundas.constants";
import { isAspect } from "../../src/modules/caelundas/caelundas.types";
import { EphemerisService } from "../../src/modules/ephemeris/ephemeris.service";
import { PIPELINE_TEST_TIMEOUT_MILLISECONDS } from "../pipeline/pipeline-window.constants";
import { runPipelineWindow } from "../pipeline/pipeline-window.functions";
import { PipelineWindowModule } from "../pipeline/pipeline-window.module";

import type { Aspect, Body } from "../../src/modules/caelundas/caelundas.types";
import type { DetectedCalendarEvent } from "../../src/modules/calendar-events/calendar-events.types";
import type { DetectorFamily } from "../../src/modules/perfective/perfective.types";
import type { INestApplicationContext } from "@nestjs/common";

const philadelphia = { latitude: 39.949_309, longitude: -75.171_69 };

/** Only the aspect detectors: the test reads simple-aspect events alone. */
const aspectsOnly = { families: new Set<DetectorFamily>(["aspects"]) };

/** Windows of the two compound-aspect fixtures, shared across sweeps. */
const windows = [
  [
    "October 2026",
    { ...philadelphia, endDate: "2026-10-02", startDate: "2026-10-01" },
  ],
  [
    "January 2026",
    { ...philadelphia, endDate: "2026-01-17", startDate: "2026-01-15" },
  ],
] as const;

/** The two bodies and the aspect a simple-aspect event names in its tags. */
function parseSimpleAspect(
  event: DetectedCalendarEvent,
): null | { aspect: Aspect; body1: Body; body2: Body } {
  const tags = event.tags.map((tag) => tag.toLowerCase());
  const [body1, body2, ...others] = aspectBodies.filter((body) =>
    tags.includes(body),
  );
  const aspect = tags.find((tag) => isAspect(tag));
  if (!aspect || !body1 || !body2 || others.length > 0) return null;
  return { aspect, body1, body2 };
}

/**
 * Seeding must not invent simple aspects: any simple aspect forming at a
 * window's first minute has to be one that was out of orb the minute before,
 * judged from the real ephemeris rather than from caelundas' own events.
 */
describe(
  "simple aspects at the window start",
  { timeout: PIPELINE_TEST_TIMEOUT_MILLISECONDS },
  () => {
    let context: INestApplicationContext;

    beforeAll(async () => {
      context = await NestFactory.createApplicationContext(
        PipelineWindowModule,
        Object.assign(new NestApplicationContextOptions(), {
          abortOnError: false,
          logger: false,
        }),
      );
    });

    afterAll(async () => {
      await context.close();
    });

    it.each(windows)(
      "forms at the first minute of %s only pairs that were out of orb a minute earlier",
      async (_name, window) => {
        expect.hasAssertions();

        const { input, perfective } = await runPipelineWindow(
          window,
          aspectsOnly,
        );
        const firstMinute = input.start.clone().startOf("day");
        const previousMinute = firstMinute.clone().subtract(1, "minute");
        const coordinateEphemerisByBody = context
          .get(EphemerisService)
          .getCoordinateEphemerisByBody({
            bodies: [...aspectBodies],
            end: firstMinute,
            start: previousMinute,
            timezone: input.timezone,
          });
        const aspectsUtilitiesService = context.get(AspectsUtilitiesService);
        const longitudeBefore = (body: Body): number => {
          const coordinate =
            coordinateEphemerisByBody[body][previousMinute.toISOString()];
          if (!coordinate) {
            throw new Error(
              `No ${body} longitude at ${previousMinute.toISOString()}`,
            );
          }
          return coordinate.longitude;
        };

        const inOrbBefore = perfective
          .filter(
            (event) =>
              event.start.isSame(firstMinute) &&
              ["Simple Aspect", "Forming"].every((tag) =>
                event.tags.includes(tag),
              ),
          )
          .filter((event) => {
            const parsed = parseSimpleAspect(event);
            return (
              parsed === null ||
              aspectsUtilitiesService.isAspect({
                aspect: parsed.aspect,
                longitudeBody1: longitudeBefore(parsed.body1),
                longitudeBody2: longitudeBefore(parsed.body2),
              })
            );
          });

        expect(inOrbBefore.map((event) => event.summary)).toStrictEqual([]);
      },
    );
  },
);
