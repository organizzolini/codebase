import moment from "moment-timezone";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import {
  aspectBodies,
  TRACKED_PARTNERS_BY_BODY,
} from "../../aspects.constants";
import { AspectsUtilitiesModule } from "../aspects-utilities/aspects-utilities.module";
import { ProgressiveAspectModule } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { SimpleAspectsService } from "./simple-aspects.service";

import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";

type Longitudes = readonly [previous: number, current: number, next: number];

const minute = moment.utc("2026-03-21T12:00:00.000Z");

/** Ephemerides around `minute`, every body still at 100° unless it is named. */
function ephemeridesOf(
  longitudes: Partial<Record<Body, Longitudes>>,
): Record<Body, CoordinateEphemeris> {
  return Object.fromEntries(
    aspectBodies.map((body) => [
      body,
      Object.fromEntries(
        (longitudes[body] ?? [100, 100, 100]).map((longitude, index) => [
          minute
            .clone()
            .add(index - 1, "minutes")
            .toISOString(),
          { latitude: 0, longitude },
        ]),
      ),
    ]),
  ) as Record<Body, CoordinateEphemeris>;
}

describe(SimpleAspectsService, () => {
  let service: SimpleAspectsService;

  const testingModuleOptions = {
    imports: [EphemerisModule, AspectsUtilitiesModule, ProgressiveAspectModule],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      SimpleAspectsService,
      testingModuleOptions,
    );
    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SimpleAspectsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(SimpleAspectsService);
  });

  describe("detect", () => {
    const detectPair = (
      body2: Body,
      longitudes: Longitudes,
    ): { summary: string; tags: string[] }[] =>
      service
        .detect({
          bodies: ["sun", body2],
          coordinateEphemerisByBody: ephemeridesOf({
            [body2]: longitudes,
            sun: [0, 0, 0],
          }),
          minute,
        })
        .map(({ summary, tags }) => ({ summary, tags: tags.slice(3) }));

    it.each<{
      aspect: string;
      aspectTag: string;
      longitudes: Longitudes;
      phase: string;
      summary: string;
    }>([
      {
        aspect: "Opposite",
        aspectTag: "Major Aspect",
        longitudes: [189, 187, 185],
        phase: "Forming",
        summary: "☀️☍♂️ Sun opposite Mars",
      },
      {
        aspect: "Conjunct",
        aspectTag: "Major Aspect",
        longitudes: [359.5, 0.5, 1.5],
        phase: "Perfective",
        summary: "☀️☌♂️ Sun conjunct Mars",
      },
      {
        aspect: "Trine",
        aspectTag: "Major Aspect",
        longitudes: [122, 125, 127],
        phase: "Dissolving",
        summary: "☀️△♂️ Sun trine Mars",
      },
      {
        aspect: "Quincunx",
        aspectTag: "Minor Aspect",
        longitudes: [149.9, 150.1, 150.3],
        phase: "Perfective",
        summary: "☀️⚻♂️ Sun quincunx Mars",
      },
      {
        aspect: "Quintile",
        aspectTag: "Specialty Aspect",
        longitudes: [71.9, 72.1, 72.3],
        phase: "Perfective",
        summary: "☀️⬠♂️ Sun quintile Mars",
      },
    ])(
      "detects $phase $aspect as a $aspectTag",
      ({ aspect, aspectTag, longitudes, phase, summary }) => {
        expect(detectPair("mars", longitudes)).toStrictEqual([
          { summary, tags: [aspectTag, "Sun", "Mars", aspect, phase] },
        ]);
      },
    );

    it("names a body of several words in full", () => {
      expect(
        detectPair("lunar apogee", [89.9, 90.1, 90.3]).map(({ tags }) => tags),
      ).toStrictEqual([
        ["Major Aspect", "Sun", "Lunar Apogee", "Square", "Perfective"],
      ]);
    });

    it("detects nothing between bodies outside every orb", () => {
      expect(detectPair("mars", [15, 15.1, 15.2])).toStrictEqual([]);
    });

    it("detects each tracked pair of a body once when it is given no bodies", () => {
      const events = service.detect({
        coordinateEphemerisByBody: ephemeridesOf({ mars: [91.9, 92, 92.1] }),
        minute,
      });

      expect(events.every(({ tags }) => tags.includes("Mars"))).toBe(true);
      expect(events).toHaveLength(
        TRACKED_PARTNERS_BY_BODY.get("mars")?.size ?? 0,
      );
    });
  });

  describe("detectActive", () => {
    it("lists the aspects of every family in orb now and a minute ago", () => {
      const active = service.detectActive({
        bodies: ["sun", "mars", "jupiter", "saturn"],
        coordinateEphemerisByBody: ephemeridesOf({
          jupiter: [150, 150, 150],
          mars: [90.5, 90.5, 90.5],
          saturn: [72, 72, 72],
          sun: [0, 0, 0],
        }),
        minute,
      });

      expect(active).toStrictEqual(
        expect.arrayContaining([
          { aspect: "square", bodies: ["sun", "mars"] },
          { aspect: "quincunx", bodies: ["sun", "jupiter"] },
          { aspect: "quintile", bodies: ["sun", "saturn"] },
        ]),
      );
    });

    it("scans every tracked pair when it is given no bodies", () => {
      const active = service.detectActive({
        coordinateEphemerisByBody: ephemeridesOf({}),
        minute,
      });
      const pairs =
        [...TRACKED_PARTNERS_BY_BODY.values()].reduce(
          (total, partners) => total + partners.size,
          0,
        ) / 2;

      expect(active).toHaveLength(pairs);
    });
  });

  describe("detectProgressive", () => {
    it.each([
      ["Major Aspect", "Square"],
      ["Minor Aspect", "Quincunx"],
      ["Specialty Aspect", "Quintile"],
    ])("spans a %s from forming to dissolving", (aspectTag, aspect) => {
      const boundaryAt = (
        phase: string,
        iso: string,
      ): Parameters<typeof service.detectProgressive>[0][number] => ({
        description: `Sun ${phase.toLowerCase()} ${aspect.toLowerCase()} Mars`,
        end: moment.utc(iso),
        start: moment.utc(iso),
        summary: `Sun ${aspect.toLowerCase()} Mars`,
        tags: ["Simple Aspect", aspectTag, "Sun", "Mars", aspect, phase],
      });

      expect(
        service
          .detectProgressive([
            boundaryAt("Forming", "2026-03-01T00:00:00Z"),
            boundaryAt("Dissolving", "2026-03-05T00:00:00Z"),
          ])
          .map(({ end, start, tags }) => [
            start.toISOString(),
            end.toISOString(),
            ...tags.slice(3),
          ]),
      ).toStrictEqual([
        [
          "2026-03-01T00:00:00.000Z",
          "2026-03-05T00:00:00.000Z",
          aspectTag,
          "Mars",
          "Sun",
          aspect,
        ],
      ]);
    });
  });
});
