import moment from "moment-timezone";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { AspectsUtilitiesService } from "../../../aspects-utilities/aspects-utilities.service";
import { AspectEphemerisService } from "../../../aspects-utilities/modules/aspect-ephemeris/aspect-ephemeris.service";

import { MinorAspectsComposerService } from "./minor-aspects-composer.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

describe(MinorAspectsComposerService, () => {
  let service: MinorAspectsComposerService;
  let aspectEphemerisService: DeepMocked<AspectEphemerisService>;
  let progressiveUtilitiesService: DeepMocked<ProgressiveUtilitiesService>;

  const testingModuleOptions = {
    mocks: [AspectEphemerisService, ProgressiveUtilitiesService],
    providers: [
      AspectsUtilitiesService,
      MathService,
      EphemerisConstantsService,
    ],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      MinorAspectsComposerService,
      testingModuleOptions,
    );

    service = instance;
    aspectEphemerisService = module.get(AspectEphemerisService);
    progressiveUtilitiesService = module.get(ProgressiveUtilitiesService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MinorAspectsComposerService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(MinorAspectsComposerService);
  });

  it("assembles boundary events for every phase", () => {
    const timestamp = moment.utc("2024-03-21T12:00:00.000Z");

    expect(
      service.assembleMinorAspectEvent({
        body1: "sun",
        body2: "moon",
        minorAspect: "semisextile",
        phase: "perfective",
        timestamp,
      }),
    ).toStrictEqual(
      expect.objectContaining({
        description: "Sun perfective semisextile Moon",
        summary: "☀️⚺🌙 Sun semisextile Moon",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Minor Aspect",
          "Sun",
          "Moon",
          "Semisextile",
          "Perfective",
        ],
      }),
    );

    expect(
      service.assembleMinorAspectEvent({
        body1: "sun",
        body2: "moon",
        minorAspect: "semisextile",
        phase: "forming",
        timestamp,
      }),
    ).toStrictEqual(
      expect.objectContaining({
        description: "Sun forming semisextile Moon",
        summary: "☀️⚺🌙 Sun semisextile Moon",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Minor Aspect",
          "Sun",
          "Moon",
          "Semisextile",
          "Forming",
        ],
      }),
    );

    expect(
      service.assembleMinorAspectEvent({
        body1: "sun",
        body2: "moon",
        minorAspect: "semisextile",
        phase: "dissolving",
        timestamp,
      }),
    ).toStrictEqual(
      expect.objectContaining({
        description: "Sun dissolving semisextile Moon",
        summary: "☀️⚺🌙 Sun semisextile Moon",
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Minor Aspect",
          "Sun",
          "Moon",
          "Semisextile",
          "Dissolving",
        ],
      }),
    );
  });

  it("names multi-word bodies in start case so grouping keys form", () => {
    const event = service.assembleMinorAspectEvent({
      body1: "moon",
      body2: "north lunar node",
      minorAspect: "semisextile",
      phase: "forming",
      timestamp: moment.utc("2026-02-17T12:00:00.000Z"),
    });

    expect(event.description).toBe("Moon forming semisextile North Lunar Node");
    expect(event.tags).toContain("North Lunar Node");
    expect(service.buildGroupKey(event)).toBe(
      "Moon-Semisextile-North Lunar Node",
    );
  });

  it("extracts and casts aspect components", () => {
    expect(
      service.extractAspectComponents([
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Minor Aspect",
        "Moon",
        "Sun",
        "Semisextile",
      ]),
    ).toStrictEqual({
      aspect: "semisextile",
      aspectCapitalized: "Semisextile",
      body1: "moon",
      body1Capitalized: "Moon",
      body2: "sun",
      body2Capitalized: "Sun",
    });

    expect(
      service.castAspectComponentsToTypes({
        aspectCapitalized: "Semisextile",
        body1Capitalized: "Moon",
        body2Capitalized: "Sun",
        tags: ["Semisextile", "Moon", "Sun"],
      }),
    ).toStrictEqual({
      aspect: "semisextile",
      body1: "moon",
      body2: "sun",
    });

    expect(() =>
      service.extractAspectComponents(["Astronomy", "Minor Aspect", "Moon"]),
    ).toThrow("Could not extract aspect info");
  });

  it("builds progressive events and grouping keys", () => {
    const minute = moment.utc("2024-03-21T12:00:00.000Z");
    const beginning = {
      description: "Sun forming semisextile Moon",
      end: minute,
      start: minute,
      summary: "☀️⚺🌙 Sun semisextile Moon",
      tags: [
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Minor Aspect",
        "Moon",
        "Sun",
        "Semisextile",
        "Forming",
      ],
    };
    const ending = {
      ...beginning,
      description: "Sun dissolving semisextile Moon",
      end: minute.clone().add(1, "hour"),
      start: minute.clone().add(1, "hour"),
      summary: "☀️⚺🌙 Sun semisextile Moon",
      tags: beginning.tags.map((tag) =>
        tag === "Forming" ? "Dissolving" : tag,
      ),
    };

    progressiveUtilitiesService.pairProgressiveEvents.mockReturnValue([
      [beginning, ending],
    ]);

    expect(service.buildGroupKey(beginning)).toBe("Moon-Semisextile-Sun");
    expect(service.buildGroupKey({ ...beginning, tags: ["Moon"] })).toBe("");

    expect(
      service.getMinorAspectProgressiveEvent(beginning, ending),
    ).toStrictEqual(
      expect.objectContaining({
        description: "Sun semisextile Moon",
        summary: beginning.summary,
        tags: [
          "Astronomy",
          "Astrology",
          "Simple Aspect",
          "Minor Aspect",
          "Moon",
          "Sun",
          "Semisextile",
        ],
      }),
    );

    expect(
      service.processAspectGroup("Moon-Semisextile-Sun", [beginning, ending]),
    ).toHaveLength(1);
    expect(service.processAspectGroup("", [beginning, ending])).toStrictEqual(
      [],
    );

    const pairProgressiveEventsCall =
      progressiveUtilitiesService.pairProgressiveEvents.mock.calls[0];

    expect(pairProgressiveEventsCall).toStrictEqual([
      [beginning],
      [ending],
      "minor aspect Moon-Semisextile-Sun",
    ]);
  });

  it("reads longitudes from ephemerides and rejects invalid input", () => {
    aspectEphemerisService.getLongitudesWindowForBody.mockReturnValue({
      current: 10,
      next: 11,
      previous: 9,
    });

    expect(
      service.getLongitudesWindowForBody({
        body: "sun",
        coordinateEphemerisByBody: { sun: {} } as never,
        minute: moment.utc("2024-03-21T12:00:00.000Z"),
        nextMinute: moment.utc("2024-03-21T12:01:00.000Z"),
        previousMinute: moment.utc("2024-03-21T11:59:00.000Z"),
      }),
    ).toStrictEqual({ current: 10, next: 11, previous: 9 });

    expect(() =>
      service.castAspectComponentsToTypes({
        aspectCapitalized: "Not An Aspect",
        body1Capitalized: "Moon",
        body2Capitalized: "Sun",
        tags: ["Moon", "Sun"],
      }),
    ).toThrow("Could not extract typed values");
  });

  it("falls back to empty first body when sorted tag output is sparse", () => {
    const toSortedSpy = vi
      .spyOn(Array.prototype, "toSorted")
      .mockReturnValueOnce([undefined, "Sun"]);

    expect(() =>
      service.extractAspectComponents([
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Minor Aspect",
        "Moon",
        "Sun",
        "Semisextile",
      ]),
    ).toThrow("Could not extract typed values");

    toSortedSpy.mockRestore();
  });

  it("falls back to empty second body when sorted tag output is sparse", () => {
    const toSortedSpy = vi
      .spyOn(Array.prototype, "toSorted")
      .mockReturnValueOnce(["Moon", undefined]);

    expect(() =>
      service.extractAspectComponents([
        "Astronomy",
        "Astrology",
        "Simple Aspect",
        "Minor Aspect",
        "Moon",
        "Sun",
        "Semisextile",
      ]),
    ).toThrow("Could not extract typed values");

    toSortedSpy.mockRestore();
  });
});
