import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";
import { ProgressiveAspectModule } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { SimpleAspectsService } from "./simple-aspects.service";

import type { Body } from "../../../../../ephemeris/ephemeris.types";

/**
 * The detector over a real ephemeris: the Moon laps the Sun once a month, so it
 * makes an aspect of every family within a few days of a new moon.
 */
describe("simpleAspectsService integration", () => {
  let service: SimpleAspectsService;
  let ephemerisService: EphemerisService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      SimpleAspectsService,
      {
        imports: [
          EphemerisModule,
          AspectsUtilitiesModule,
          ProgressiveAspectModule,
        ],
      },
    );
    service = instance;
    ephemerisService = module.get(EphemerisService, { strict: false });
  });

  it("follows the Moon's aspects to the Sun from a new moon to first quarter", () => {
    const bodies: Body[] = ["sun", "moon"];
    const start = moment.utc("2026-03-18T00:00:00Z");
    const end = moment.utc("2026-03-26T00:00:00Z");
    const coordinateEphemerisByBody =
      ephemerisService.getCoordinateEphemerisByBody({
        bodies,
        end: end.clone().add(1, "minute"),
        start: start.clone().subtract(1, "minute"),
        timezone: "UTC",
      });
    const events = Array.from({ length: end.diff(start, "minutes") }, (_, at) =>
      service.detect({
        bodies,
        coordinateEphemerisByBody,
        minute: start.clone().add(at, "minutes"),
      }),
    ).flat();

    expect(
      events
        .filter(({ tags }) => tags.includes("Perfective"))
        .map(({ tags }) => [tags[3], tags[6]]),
    ).toStrictEqual([
      ["Major Aspect", "Conjunct"],
      ["Minor Aspect", "Semisextile"],
      ["Specialty Aspect", "Undecile"],
      ["Specialty Aspect", "Decile"],
      ["Specialty Aspect", "Novile"],
      ["Minor Aspect", "Semisquare"],
      ["Specialty Aspect", "Septile"],
      ["Major Aspect", "Sextile"],
      ["Specialty Aspect", "Quintile"],
      ["Major Aspect", "Square"],
    ]);

    const spans = service.detectProgressive(events);

    expect(spans.map(({ description }) => description)).toContain(
      "Sun conjunct Moon",
    );
    expect(
      spans.every(({ end: until, start: from }) => until.isAfter(from)),
    ).toBe(true);
  });
});
