import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";

import { ProgressiveAspectService } from "./progressive-aspect.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

/** One boundary of an aspect, as the detectors emit it. */
function boundary(args: {
  aspect?: string;
  aspectTag?: string;
  bodies: [string, string];
  day: number;
  phase: "Dissolving" | "Forming" | "Perfective";
}): DetectedCalendarEvent {
  const {
    aspect = "Conjunct",
    aspectTag = "Major Aspect",
    bodies,
    day,
    phase,
  } = args;
  const minute = moment.utc("2026-03-01T00:00:00Z").add(day, "days");

  return {
    description: `${bodies[0]} ${phase.toLowerCase()} ${aspect.toLowerCase()} ${bodies[1]}`,
    end: minute,
    start: minute,
    summary: `${bodies[0]} ${aspect.toLowerCase()} ${bodies[1]}`,
    tags: ["Astronomy", "Simple Aspect", aspectTag, ...bodies, aspect, phase],
  };
}

describe(ProgressiveAspectService, () => {
  let service: ProgressiveAspectService;
  let logger: BuiltTestingModule<ProgressiveAspectService>["logger"];

  const testingModuleOptions = {
    providers: [EphemerisConstantsService, ProgressiveUtilitiesService],
  };

  beforeAll(async () => {
    ({ instance: service, logger } = await buildTestingModule(
      ProgressiveAspectService,
      testingModuleOptions,
    ));
  });

  beforeEach(() => {
    logger.warn.mockClear();
  });

  const buildSpans = (
    events: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] =>
    service.buildSpans({
      aspects: ["conjunct", "trine"],
      aspectTag: "Major Aspect",
      bodies: ["sun", "moon", "lunar apogee"],
      events,
    });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ProgressiveAspectService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(ProgressiveAspectService);
  });

  it("spans an aspect from its forming to its dissolving, naming the bodies in order", () => {
    const bodies: [string, string] = ["Sun", "Lunar Apogee"];
    const forming = boundary({ bodies, day: 1, phase: "Forming" });
    const dissolving = boundary({ bodies, day: 3, phase: "Dissolving" });

    expect(
      buildSpans([
        forming,
        boundary({ bodies, day: 2, phase: "Perfective" }),
        dissolving,
      ]),
    ).toStrictEqual([
      {
        description: "Sun conjunct Lunar Apogee",
        end: dissolving.start,
        start: forming.start,
        summary: "Sun conjunct Lunar Apogee",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Major Aspect",
          "Lunar Apogee",
          "Sun",
          "Conjunct",
        ],
      },
    ]);
  });

  it("pairs each aspect of each two bodies apart, whatever order the bodies are in", () => {
    const spans = buildSpans([
      boundary({ bodies: ["Sun", "Moon"], day: 1, phase: "Forming" }),
      boundary({
        aspect: "Trine",
        bodies: ["Sun", "Moon"],
        day: 2,
        phase: "Forming",
      }),
      boundary({ bodies: ["Sun", "Lunar Apogee"], day: 3, phase: "Forming" }),
      boundary({ bodies: ["Moon", "Sun"], day: 4, phase: "Dissolving" }),
      boundary({
        bodies: ["Sun", "Lunar Apogee"],
        day: 5,
        phase: "Dissolving",
      }),
      boundary({
        aspect: "Trine",
        bodies: ["Sun", "Moon"],
        day: 6,
        phase: "Dissolving",
      }),
    ]);

    expect(
      spans.map(({ description, end, start }) => [
        description,
        start.date(),
        end.date(),
      ]),
    ).toStrictEqual([
      ["Sun conjunct Moon", 2, 5],
      ["Sun trine Moon", 3, 7],
      ["Sun conjunct Lunar Apogee", 4, 6],
    ]);
  });

  it("leaves another family's events alone", () => {
    const bodies: [string, string] = ["Sun", "Moon"];

    expect(
      buildSpans([
        boundary({
          aspectTag: "Minor Aspect",
          bodies,
          day: 1,
          phase: "Forming",
        }),
        boundary({
          aspectTag: "Minor Aspect",
          bodies,
          day: 2,
          phase: "Dissolving",
        }),
      ]),
    ).toStrictEqual([]);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("warns about events that do not name two bodies and an aspect", () => {
    expect(
      buildSpans([
        boundary({ bodies: ["Sun", "Nowhere"], day: 1, phase: "Forming" }),
      ]),
    ).toStrictEqual([]);
    expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
      "📐 Skipping aspect events that do not name two bodies and an aspect",
      undefined,
      expect.objectContaining({ aspectTag: "Major Aspect", events: 1 }),
    );
  });
});
